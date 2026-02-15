/**
 * TouchJoystick — Virtual arcade joystick for mobile play.
 * A draggable knob inside a circular base. Drag in any of the 4 cardinal
 * directions to move. Fires repeated direction events while held.
 * Only visible on mobile (controlled via CSS).
 */

import { useRef, useCallback, useEffect } from 'react';
import type { Direction } from '@/types/game';
import styles from './TouchJoystick.module.scss';

/** Minimum drag distance (px) before a direction is registered */
const DEADZONE = 18;
/** Max distance the knob can travel from center (px) */
const MAX_TRAVEL = 40;
/** Initial delay before the first repeat fires (ms) — prevents accidental double-moves */
const INITIAL_DELAY_MS = 300;
/** Repeat interval while the stick is held in a direction (ms) */
const REPEAT_MS = 250;

export interface TouchJoystickProps {
  onDirection: (dir: Direction) => void;
  disabled: boolean;
  side?: 'left' | 'right';
  label?: string;
}

function getDirection(dx: number, dy: number): Direction | null {
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < DEADZONE) return null;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'right' : 'left';
  }
  return dy > 0 ? 'down' : 'up';
}

export function TouchJoystick({ onDirection, disabled, side, label }: TouchJoystickProps): JSX.Element {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const repeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastDirRef = useRef<Direction | null>(null);
  const onDirRef = useRef(onDirection);
  onDirRef.current = onDirection;

  const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopRepeat = useCallback(() => {
    if (delayRef.current) {
      clearTimeout(delayRef.current);
      delayRef.current = null;
    }
    if (repeatRef.current) {
      clearInterval(repeatRef.current);
      repeatRef.current = null;
    }
    lastDirRef.current = null;
  }, []);

  const moveKnob = useCallback((dx: number, dy: number) => {
    if (!knobRef.current) return;
    const dist = Math.sqrt(dx * dx + dy * dy);
    let cx = dx;
    let cy = dy;
    if (dist > MAX_TRAVEL) {
      const scale = MAX_TRAVEL / dist;
      cx = dx * scale;
      cy = dy * scale;
    }
    knobRef.current.style.transform = `translate(${cx}px, ${cy}px)`;
  }, []);

  const resetKnob = useCallback(() => {
    if (knobRef.current) {
      knobRef.current.style.transition = 'transform 0.15s ease-out';
      knobRef.current.style.transform = 'translate(0px, 0px)';
      /* Remove transition after it completes so dragging feels instant */
      setTimeout(() => {
        if (knobRef.current) knobRef.current.style.transition = 'none';
      }, 160);
    }
  }, []);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) return;
      e.preventDefault();
      const base = baseRef.current;
      if (!base) return;
      const rect = base.getBoundingClientRect();
      centerRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      /* Remove spring transition for instant response */
      if (knobRef.current) knobRef.current.style.transition = 'none';
    },
    [disabled],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled) return;
      e.preventDefault();
      const touch = e.touches[0];
      if (!touch) return;
      const dx = touch.clientX - centerRef.current.x;
      const dy = touch.clientY - centerRef.current.y;
      moveKnob(dx, dy);

      const dir = getDirection(dx, dy);
      if (dir && dir !== lastDirRef.current) {
        /* Direction changed — fire immediately, then wait before repeating */
        stopRepeat();
        lastDirRef.current = dir;
        onDirRef.current(dir);
        /* After an initial delay, start repeating at a comfortable pace */
        delayRef.current = setTimeout(() => {
          delayRef.current = null;
          repeatRef.current = setInterval(() => {
            if (lastDirRef.current) {
              onDirRef.current(lastDirRef.current);
            }
          }, REPEAT_MS);
        }, INITIAL_DELAY_MS);
      } else if (!dir) {
        /* Back in deadzone — stop repeating */
        stopRepeat();
      }
    },
    [disabled, moveKnob, stopRepeat],
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      stopRepeat();
      resetKnob();
    },
    [stopRepeat, resetKnob],
  );

  /* Cleanup on unmount */
  useEffect(() => {
    return () => stopRepeat();
  }, [stopRepeat]);

  const sideClass = side ? styles[`joystick--${side}`] : '';

  return (
    <div
      className={`${styles.joystick} ${sideClass}`}
      aria-label={label ?? 'Virtual joystick — drag to move'}
      ref={baseRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      {/* Outer ring (base) */}
      <div className={styles.base}>
        {/* Direction indicators */}
        <span className={`${styles.arrow} ${styles.arrowUp}`}>▲</span>
        <span className={`${styles.arrow} ${styles.arrowDown}`}>▼</span>
        <span className={`${styles.arrow} ${styles.arrowLeft}`}>◀</span>
        <span className={`${styles.arrow} ${styles.arrowRight}`}>▶</span>
        {/* Draggable knob */}
        <div className={styles.knob} ref={knobRef} />
      </div>
    </div>
  );
}
