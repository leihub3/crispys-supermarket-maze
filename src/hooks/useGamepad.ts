/**
 * useGamepad — Polls connected gamepads via the Gamepad API and fires
 * direction / button callbacks.
 *
 * Handles the "Twin USB Joystick" adapter (Vendor: 20bc Product: 5500)
 * and similar generic dual-PS adapters where:
 *   - D-pad is on a hat-switch axis (axis 9) with neutral ≈ 3.286
 *   - Left stick = axes 0/1, right stick = axes 2/5
 *   - Triggers rest at -1 (axes 3, 4) — must NOT be read as directions
 *   - 15 buttons, no standard mapping
 *   - Both controllers appear as separate gamepad devices (index 0, 1)
 *
 * Also supports standard-mapping controllers (PS4/5, Xbox) as fallback.
 */

import { useEffect, useRef, useState } from 'react';
import type { Direction } from '@/types/game';

/* ─── Constants ─── */
const REPEAT_GATE_MS = 150;
const STICK_DEADZONE = 0.35;
/** Any axis whose initial (rest) absolute value is > this is a trigger, not a stick */
const TRIGGER_REST_THRESHOLD = 0.5;
/** Hat-switch neutral value is far outside [-1.5, 1.5] */
const HAT_NEUTRAL_THRESHOLD = 1.5;

type ButtonAction = 'restart' | 'menu';

/* ─── Hat switch decoder ─── */
/**
 * Generic USB adapters encode D-pad as a single axis with 8 discrete positions
 * plus a neutral sentinel (typically ≈ 3.286 for 7-step encoding).
 *
 * Mapping: value = (2 * step / 7) - 1
 *   step 0 → -1.000 → Up
 *   step 1 → -0.714 → Up-Right
 *   step 2 → -0.429 → Right
 *   step 3 → -0.143 → Down-Right
 *   step 4 →  0.143 → Down
 *   step 5 →  0.429 → Down-Left
 *   step 6 →  0.714 → Left
 *   step 7 →  1.000 → Up-Left
 *   neutral →  3.286 (or any value > 1.5)
 */
function decodeHat(value: number): { up: boolean; down: boolean; left: boolean; right: boolean } {
  const none = { up: false, down: false, left: false, right: false };
  if (Math.abs(value) > HAT_NEUTRAL_THRESHOLD) return none; // neutral

  // Round to nearest step 0-7
  const step = Math.round(((value + 1) / 2) * 7);
  switch (step) {
    case 0: return { up: true,  down: false, left: false, right: false };
    case 1: return { up: true,  down: false, left: false, right: true  };
    case 2: return { up: false, down: false, left: false, right: true  };
    case 3: return { up: false, down: true,  left: false, right: true  };
    case 4: return { up: false, down: true,  left: false, right: false };
    case 5: return { up: false, down: true,  left: true,  right: false };
    case 6: return { up: false, down: false, left: true,  right: false };
    case 7: return { up: true,  down: false, left: true,  right: false };
    default: return none;
  }
}

/* ─── Main hook ─── */
export function useGamepad(
  onDirectionP1: (dir: Direction) => void,
  onDirectionP2: (dir: Direction) => void,
  onButtonP1?: (button: ButtonAction) => void,
  onButtonP2?: (button: ButtonAction) => void,
): void {
  const cbRef = useRef({ onDirectionP1, onDirectionP2, onButtonP1, onButtonP2 });
  cbRef.current = { onDirectionP1, onDirectionP2, onButtonP1, onButtonP2 };

  useEffect(() => {
    const lastFire: Record<string, number> = {};
    function gated(key: string, now: number): boolean {
      if (now - (lastFire[key] ?? 0) < REPEAT_GATE_MS) return false;
      lastFire[key] = now;
      return true;
    }

    /** Per-gamepad rest state: axis index → rest value (captured on first poll) */
    const restState = new Map<number, number[]>();

    /** Returns true if a specific axis on a gamepad is a "stick" axis (rests near 0) */
    function isStickAxis(gpIdx: number, axisIdx: number): boolean {
      const rest = restState.get(gpIdx);
      if (!rest || rest[axisIdx] === undefined) return true; // assume stick if unknown
      return Math.abs(rest[axisIdx]) < TRIGGER_REST_THRESHOLD;
    }

    /** Read direction from a pair of axes (only if both rest near 0) */
    function readStick(
      gp: Gamepad, gpIdx: number, xIdx: number, yIdx: number,
      prefix: string, now: number, onDir: (d: Direction) => void,
    ): void {
      if (!isStickAxis(gpIdx, xIdx) || !isStickAxis(gpIdx, yIdx)) return;
      const x = gp.axes[xIdx] ?? 0;
      const y = gp.axes[yIdx] ?? 0;
      if (y < -STICK_DEADZONE && gated(`${prefix}-up`, now)) onDir('up');
      if (y > STICK_DEADZONE  && gated(`${prefix}-dn`, now)) onDir('down');
      if (x < -STICK_DEADZONE && gated(`${prefix}-lt`, now)) onDir('left');
      if (x > STICK_DEADZONE  && gated(`${prefix}-rt`, now)) onDir('right');
    }

    /** Read hat-switch axis */
    function readHat(
      gp: Gamepad, axisIdx: number,
      prefix: string, now: number, onDir: (d: Direction) => void,
    ): void {
      const val = gp.axes[axisIdx];
      if (val === undefined) return;
      const dirs = decodeHat(val);
      if (dirs.up    && gated(`${prefix}-up`, now)) onDir('up');
      if (dirs.down  && gated(`${prefix}-dn`, now)) onDir('down');
      if (dirs.left  && gated(`${prefix}-lt`, now)) onDir('left');
      if (dirs.right && gated(`${prefix}-rt`, now)) onDir('right');
    }

    /** Read standard D-pad buttons 12-15 */
    function readDpad(
      gp: Gamepad, prefix: string, now: number, onDir: (d: Direction) => void,
    ): void {
      if (gp.buttons.length <= 15) return;
      if (gp.buttons[12]?.pressed && gated(`${prefix}-up`, now)) onDir('up');
      if (gp.buttons[13]?.pressed && gated(`${prefix}-dn`, now)) onDir('down');
      if (gp.buttons[14]?.pressed && gated(`${prefix}-lt`, now)) onDir('left');
      if (gp.buttons[15]?.pressed && gated(`${prefix}-rt`, now)) onDir('right');
    }

    /* ---- Connection events ---- */
    function onConnected(e: GamepadEvent) {
      const gp = e.gamepad;
      console.log(
        `%c[GAMEPAD CONNECTED] index=${gp.index} id="${gp.id}" ` +
        `mapping="${gp.mapping}" buttons=${gp.buttons.length} axes=${gp.axes.length}`,
        'color: lime; font-weight: bold; font-size: 14px',
      );
      // Capture rest state
      restState.set(gp.index, [...gp.axes]);
      console.log(`[GAMEPAD ${gp.index}] rest axes: [${gp.axes.map(a => a.toFixed(3)).join(', ')}]`);
    }
    function onDisconnected(e: GamepadEvent) {
      console.log(
        `%c[GAMEPAD DISCONNECTED] index=${e.gamepad.index}`,
        'color: red; font-weight: bold',
      );
      restState.delete(e.gamepad.index);
    }
    window.addEventListener('gamepadconnected', onConnected);
    window.addEventListener('gamepaddisconnected', onDisconnected);

    /* ---- Poll loop ---- */
    let rafId: number;
    const logged = new Set<number>();

    function poll() {
      const gamepads = navigator.getGamepads?.() ?? [];
      const now = performance.now();

      for (let gpIdx = 0; gpIdx < gamepads.length; gpIdx++) {
        const gp = gamepads[gpIdx];
        if (!gp || !gp.connected) continue;

        // Capture rest state on first poll if not captured via event
        if (!restState.has(gpIdx)) {
          restState.set(gpIdx, [...gp.axes]);
        }

        // Log once
        if (!logged.has(gpIdx)) {
          logged.add(gpIdx);
          console.log(
            `[Gamepad ${gpIdx}] "${gp.id}" mapping="${gp.mapping}" ` +
            `btns=${gp.buttons.length} axes=${gp.axes.length}`,
          );
          const stickAxes: number[] = [];
          const triggerAxes: number[] = [];
          const hatAxes: number[] = [];
          gp.axes.forEach((a, i) => {
            if (Math.abs(a) > HAT_NEUTRAL_THRESHOLD) hatAxes.push(i);
            else if (Math.abs(a) > TRIGGER_REST_THRESHOLD) triggerAxes.push(i);
            else stickAxes.push(i);
          });
          console.log(`  Stick axes (rest~0): [${stickAxes}]  Trigger axes (rest~±1): [${triggerAxes}]  Hat axes: [${hatAxes}]`);
        }

        const isP1 = gpIdx === 0;
        const onDir = isP1 ? cbRef.current.onDirectionP1 : cbRef.current.onDirectionP2;
        const onBtn = isP1 ? cbRef.current.onButtonP1 : cbRef.current.onButtonP2;
        const pfx = `gp${gpIdx}`;

        /* ---- D-pad via hat switch (axis 9 or any axis with rest > 1.5) ---- */
        for (let ai = 0; ai < gp.axes.length; ai++) {
          const rest = restState.get(gpIdx)?.[ai] ?? 0;
          if (Math.abs(rest) > HAT_NEUTRAL_THRESHOLD) {
            readHat(gp, ai, `${pfx}-hat${ai}`, now, onDir);
          }
        }

        /* ---- Left stick: axes 0/1 (if they rest near 0) ---- */
        readStick(gp, gpIdx, 0, 1, `${pfx}-ls`, now, onDir);

        /* ---- Right stick: try axes 2/5, 2/3, 4/5 (skip trigger axes) ---- */
        if (gp.axes.length >= 6) {
          readStick(gp, gpIdx, 2, 5, `${pfx}-rs25`, now, onDir);
        }
        if (gp.axes.length >= 4) {
          readStick(gp, gpIdx, 2, 3, `${pfx}-rs23`, now, onDir);
        }

        /* ---- Standard mapping D-pad (buttons 12-15) ---- */
        if (gp.mapping === 'standard') {
          readDpad(gp, `${pfx}-dpad`, now, onDir);
        }

        /* ---- Action buttons ---- */
        if (onBtn) {
          // Cross/A = button 0 (some adapters) or button 1 or 2
          for (const bi of [0, 1, 2]) {
            if (gp.buttons[bi]?.pressed && gated(`${pfx}-action${bi}`, now)) {
              onBtn('restart');
              break;
            }
          }
          // Start = button 9, 8, or 11
          for (const bi of [9, 8, 11]) {
            if (gp.buttons[bi]?.pressed && gated(`${pfx}-start${bi}`, now)) {
              onBtn('menu');
              break;
            }
          }
        }
      }

      rafId = requestAnimationFrame(poll);
    }

    rafId = requestAnimationFrame(poll);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', onConnected);
      window.removeEventListener('gamepaddisconnected', onDisconnected);
    };
  }, []);
}

/* ─── Debug hook ─── */
/**
 * Drop this into any component to see live gamepad state in the console.
 * Returns whether a gamepad is currently connected.
 */
export function useGamepadDebug(): boolean {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    function onConn() { setConnected(true); }
    function onDisc() {
      const gps = navigator.getGamepads?.() ?? [];
      const any = Array.from(gps).some(g => g?.connected);
      setConnected(any);
    }
    window.addEventListener('gamepadconnected', onConn);
    window.addEventListener('gamepaddisconnected', onDisc);

    let rafId: number;
    let lastLog = 0;
    /** Captured rest-state axes per gamepad so we only log CHANGES */
    const restAxes = new Map<number, number[]>();

    function logState() {
      const now = performance.now();
      if (now - lastLog > 200) { // throttle to ~5 logs/sec
        lastLog = now;
        const gps = navigator.getGamepads?.() ?? [];
        for (let i = 0; i < gps.length; i++) {
          const g = gps[i];
          if (!g || !g.connected) continue;

          // Capture rest axes on first read
          if (!restAxes.has(i)) {
            restAxes.set(i, [...g.axes]);
          }
          const rest = restAxes.get(i)!;

          const btns = g.buttons
            .map((b, idx) => (b.pressed || b.value > 0.1 ? `${idx}(${b.value.toFixed(2)})` : null))
            .filter(Boolean);
          // Only show axes that DIFFER from their rest value
          const axes = g.axes
            .map((a, idx) => {
              const delta = Math.abs(a - (rest[idx] ?? 0));
              return delta > 0.05 ? `${idx}:${a.toFixed(3)}` : null;
            })
            .filter(Boolean);
          if (btns.length || axes.length) {
            console.log(`[GP${i}] btns=[${btns}] axes=[${axes}]`);
          }
        }
      }
      rafId = requestAnimationFrame(logState);
    }
    rafId = requestAnimationFrame(logState);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', onConn);
      window.removeEventListener('gamepaddisconnected', onDisc);
    };
  }, []);

  return connected;
}
