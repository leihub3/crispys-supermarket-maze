/**
 * 8-bit arcade background music engine.
 * Generates looping chiptune melodies per level using Web Audio API.
 * No external audio files — everything is synthesized.
 */

/* ---- Note helpers ---- */

/** A single note: frequency in Hz (0 = rest) and duration in seconds */
interface Note {
  freq: number;
  dur: number;
}

/** Shorthand to build a note */
function n(freq: number, dur: number): Note {
  return { freq, dur };
}

/* Common note frequencies (octave 4 & 5) */
const C4 = 262, D4 = 294, E4 = 330, F4 = 349, G4 = 392, A4 = 440, B4 = 494;
const C5 = 523, D5 = 587, E5 = 659, F5 = 698, G5 = 784, A5 = 880;
const Ab4 = 415, Bb4 = 466, Eb4 = 311, Eb5 = 622;
const C6 = 1047, D6 = 1175, E6 = 1319, G6 = 1568;
const REST = 0;

/* ---- Melodies per level ---- */

/** Level 1: Cheerful bouncy C-major — supermarket shopping */
const MELODY_1: Note[] = [
  n(C5, 0.2), n(E5, 0.2), n(G5, 0.2), n(E5, 0.2),
  n(F5, 0.2), n(D5, 0.2), n(E5, 0.2), n(C5, 0.2),
  n(G4, 0.3), n(A4, 0.2), n(B4, 0.2), n(C5, 0.3),
  n(REST, 0.2),
  n(E5, 0.2), n(D5, 0.2), n(C5, 0.2), n(D5, 0.2),
  n(E5, 0.3), n(G5, 0.3), n(E5, 0.2), n(C5, 0.3),
  n(REST, 0.2),
];

const BASS_1: Note[] = [
  n(C4, 0.4), n(REST, 0.4), n(G4, 0.4), n(REST, 0.4),
  n(F4, 0.4), n(REST, 0.4), n(C4, 0.4), n(REST, 0.4),
  n(G4, 0.4), n(REST, 0.4), n(C4, 0.4), n(REST, 0.4),
];

/** Level 2: Faster, more urgent — beat the clock */
const MELODY_2: Note[] = [
  n(E5, 0.15), n(E5, 0.15), n(REST, 0.1), n(E5, 0.15),
  n(REST, 0.1), n(C5, 0.15), n(E5, 0.15), n(G5, 0.3),
  n(REST, 0.15), n(G4, 0.3), n(REST, 0.15),
  n(C5, 0.15), n(REST, 0.1), n(G4, 0.15), n(REST, 0.1), n(E4, 0.15),
  n(REST, 0.1), n(A4, 0.15), n(B4, 0.15), n(REST, 0.1),
  n(Bb4, 0.15), n(A4, 0.15), n(G4, 0.2), n(E5, 0.2), n(G5, 0.2),
  n(A5, 0.15), n(F5, 0.15), n(G5, 0.15), n(REST, 0.1),
  n(E5, 0.15), n(C5, 0.15), n(D5, 0.15), n(B4, 0.15),
  n(REST, 0.2),
];

const BASS_2: Note[] = [
  n(C4, 0.3), n(G4, 0.3), n(C4, 0.3), n(G4, 0.3),
  n(F4, 0.3), n(C4, 0.3), n(G4, 0.3), n(G4, 0.3),
  n(C4, 0.3), n(E4, 0.3), n(G4, 0.3), n(C4, 0.3),
];

/** Level 3: Tense minor key — the manager is coming */
const MELODY_3: Note[] = [
  n(A4, 0.25), n(C5, 0.25), n(E5, 0.25), n(A4, 0.25),
  n(Ab4, 0.25), n(C5, 0.25), n(Eb5, 0.25), n(Ab4, 0.25),
  n(G4, 0.25), n(B4, 0.25), n(D5, 0.25), n(G4, 0.25),
  n(REST, 0.25),
  n(E5, 0.2), n(D5, 0.2), n(C5, 0.2), n(B4, 0.2),
  n(A4, 0.4), n(REST, 0.2),
  n(A4, 0.15), n(A4, 0.15), n(C5, 0.3), n(B4, 0.3),
  n(A4, 0.4), n(REST, 0.3),
];

const BASS_3: Note[] = [
  n(A4, 0.5), n(REST, 0.5), n(Ab4, 0.5), n(REST, 0.5),
  n(G4, 0.5), n(REST, 0.5), n(A4, 0.5), n(REST, 0.5),
];

/** Level 4: Eerie, mysterious — lights out */
const MELODY_4: Note[] = [
  n(E4, 0.4), n(REST, 0.2), n(G4, 0.4), n(REST, 0.2),
  n(A4, 0.3), n(G4, 0.3), n(E4, 0.4), n(REST, 0.3),
  n(D4, 0.4), n(REST, 0.2), n(E4, 0.6), n(REST, 0.3),
  n(Eb4, 0.4), n(REST, 0.2), n(E4, 0.4), n(REST, 0.2),
  n(G4, 0.3), n(Eb4, 0.3), n(E4, 0.5), n(REST, 0.4),
  n(D4, 0.3), n(Eb4, 0.3), n(E4, 0.6), n(REST, 0.4),
];

const BASS_4: Note[] = [
  n(E4, 0.8), n(REST, 0.4), n(D4, 0.8), n(REST, 0.4),
  n(Eb4, 0.8), n(REST, 0.4), n(E4, 0.8), n(REST, 0.4),
];

/** Level 5 (201): Chill frozen — ice-blue vibes */
const MELODY_5: Note[] = [
  n(E5, 0.3), n(REST, 0.1), n(D5, 0.3), n(C5, 0.3),
  n(REST, 0.2), n(E5, 0.2), n(G5, 0.3), n(E5, 0.2),
  n(D5, 0.4), n(REST, 0.2), n(C5, 0.3), n(D5, 0.2),
  n(E5, 0.4), n(REST, 0.3),
];

const BASS_5: Note[] = [
  n(C4, 0.6), n(REST, 0.2), n(G4, 0.6), n(REST, 0.2),
  n(F4, 0.6), n(REST, 0.2), n(C4, 0.6), n(REST, 0.2),
];

/** Level 6 (202): Faster frozen rush */
const MELODY_6: Note[] = [
  n(E5, 0.15), n(G5, 0.15), n(A5, 0.15), n(G5, 0.15),
  n(E5, 0.15), n(D5, 0.15), n(C5, 0.2), n(REST, 0.1),
  n(D5, 0.15), n(E5, 0.15), n(G5, 0.2), n(A5, 0.3),
  n(REST, 0.15), n(G5, 0.15), n(E5, 0.15), n(D5, 0.15),
  n(C5, 0.3), n(REST, 0.2),
];

const BASS_6: Note[] = [
  n(A4, 0.3), n(E4, 0.3), n(A4, 0.3), n(E4, 0.3),
  n(F4, 0.3), n(C4, 0.3), n(G4, 0.3), n(D4, 0.3),
];

/** Level 7 (203): Tense frozen manager */
const MELODY_7: Note[] = [
  n(A4, 0.2), n(C5, 0.2), n(Eb5, 0.2), n(REST, 0.15),
  n(A4, 0.2), n(Bb4, 0.2), n(D5, 0.2), n(REST, 0.15),
  n(G4, 0.2), n(Bb4, 0.2), n(D5, 0.25), n(Eb5, 0.25),
  n(D5, 0.2), n(C5, 0.2), n(A4, 0.4), n(REST, 0.3),
];

const BASS_7: Note[] = [
  n(A4, 0.5), n(REST, 0.3), n(Bb4, 0.5), n(REST, 0.3),
  n(G4, 0.5), n(REST, 0.3), n(A4, 0.5), n(REST, 0.3),
];

/** Level 8 (204): Eerie deep freeze */
const MELODY_8: Note[] = [
  n(E4, 0.5), n(REST, 0.3), n(Eb4, 0.5), n(REST, 0.3),
  n(D4, 0.3), n(E4, 0.3), n(Eb4, 0.4), n(REST, 0.2),
  n(D4, 0.3), n(Eb4, 0.3), n(E4, 0.5), n(REST, 0.4),
  n(G4, 0.3), n(Eb4, 0.3), n(D4, 0.6), n(REST, 0.4),
];

const BASS_8: Note[] = [
  n(E4, 0.8), n(REST, 0.5), n(Eb4, 0.8), n(REST, 0.5),
  n(D4, 0.8), n(REST, 0.5), n(E4, 0.8), n(REST, 0.5),
];

/* ---- World 3: Produce (garden / acoustic feel) ---- */

/** Level 9 (301): Bright pastoral — fresh garden */
const MELODY_9: Note[] = [
  n(G5, 0.2), n(A5, 0.2), n(G5, 0.2), n(E5, 0.2),
  n(D5, 0.2), n(E5, 0.3), n(G5, 0.3), n(REST, 0.15),
  n(A5, 0.2), n(G5, 0.2), n(E5, 0.2), n(D5, 0.2),
  n(C5, 0.3), n(REST, 0.15), n(D5, 0.2), n(E5, 0.2),
  n(G5, 0.3), n(A5, 0.3), n(G5, 0.4), n(REST, 0.2),
];

const BASS_9: Note[] = [
  n(C4, 0.4), n(G4, 0.4), n(C4, 0.4), n(G4, 0.4),
  n(A4, 0.4), n(E4, 0.4), n(F4, 0.4), n(C4, 0.4),
];

/** Level 10 (302): Playful salad bar — bouncier */
const MELODY_10: Note[] = [
  n(E5, 0.15), n(G5, 0.15), n(A5, 0.15), n(G5, 0.15),
  n(E5, 0.2), n(D5, 0.2), n(C5, 0.2), n(REST, 0.1),
  n(D5, 0.15), n(E5, 0.15), n(F5, 0.15), n(G5, 0.15),
  n(A5, 0.3), n(G5, 0.2), n(E5, 0.3), n(REST, 0.15),
  n(C5, 0.2), n(D5, 0.2), n(E5, 0.3), n(G5, 0.3),
  n(REST, 0.2),
];

const BASS_10: Note[] = [
  n(C4, 0.3), n(E4, 0.3), n(G4, 0.3), n(E4, 0.3),
  n(F4, 0.3), n(A4, 0.3), n(G4, 0.3), n(C4, 0.3),
];

/** Level 11 (303): Spinning tension — rotation level */
const MELODY_11: Note[] = [
  n(A4, 0.2), n(C5, 0.2), n(E5, 0.2), n(G5, 0.2),
  n(E5, 0.2), n(C5, 0.2), n(A4, 0.3), n(REST, 0.15),
  n(B4, 0.2), n(D5, 0.2), n(F5, 0.2), n(A5, 0.2),
  n(F5, 0.2), n(D5, 0.2), n(B4, 0.3), n(REST, 0.15),
  n(A4, 0.2), n(E5, 0.3), n(C5, 0.3), n(A4, 0.4),
  n(REST, 0.2),
];

const BASS_11: Note[] = [
  n(A4, 0.4), n(REST, 0.4), n(B4, 0.4), n(REST, 0.4),
  n(A4, 0.4), n(REST, 0.4), n(E4, 0.4), n(REST, 0.4),
];

/** Level 12 (304): Epic produce boss */
const MELODY_12: Note[] = [
  n(E5, 0.15), n(E5, 0.15), n(REST, 0.1), n(G5, 0.2),
  n(A5, 0.15), n(G5, 0.15), n(E5, 0.2), n(REST, 0.1),
  n(D5, 0.15), n(E5, 0.15), n(G5, 0.15), n(A5, 0.15),
  n(C6, 0.3), n(REST, 0.1), n(A5, 0.2), n(G5, 0.2),
  n(E5, 0.2), n(D5, 0.2), n(E5, 0.4), n(REST, 0.2),
  n(G5, 0.2), n(A5, 0.2), n(G5, 0.2), n(E5, 0.3),
  n(REST, 0.2),
];

const BASS_12: Note[] = [
  n(A4, 0.3), n(E4, 0.3), n(A4, 0.3), n(E4, 0.3),
  n(C4, 0.3), n(G4, 0.3), n(A4, 0.3), n(E4, 0.3),
  n(F4, 0.3), n(C4, 0.3), n(A4, 0.3), n(E4, 0.3),
];

/* ---- World 4: Deli (jazzy / sizzling) ---- */

/** Level 13 (401): Jazzy deli counter */
const MELODY_13: Note[] = [
  n(C5, 0.2), n(Eb5, 0.2), n(G5, 0.25), n(Bb4, 0.15),
  n(C5, 0.2), n(REST, 0.1), n(Eb5, 0.2), n(F5, 0.2),
  n(G5, 0.3), n(REST, 0.1), n(F5, 0.15), n(Eb5, 0.15),
  n(C5, 0.3), n(REST, 0.15),
  n(Bb4, 0.2), n(C5, 0.2), n(Eb5, 0.3), n(G5, 0.3),
  n(F5, 0.2), n(Eb5, 0.2), n(C5, 0.4), n(REST, 0.2),
];

const BASS_13: Note[] = [
  n(C4, 0.3), n(Eb4, 0.3), n(G4, 0.3), n(Bb4, 0.3),
  n(Ab4, 0.3), n(G4, 0.3), n(F4, 0.3), n(C4, 0.3),
];

/** Level 14 (402): Security swing — staccato tension */
const MELODY_14: Note[] = [
  n(G4, 0.15), n(Bb4, 0.15), n(C5, 0.15), n(Eb5, 0.15),
  n(D5, 0.2), n(C5, 0.2), n(Bb4, 0.2), n(REST, 0.1),
  n(Ab4, 0.15), n(Bb4, 0.15), n(C5, 0.2), n(Eb5, 0.3),
  n(D5, 0.2), n(C5, 0.2), n(Bb4, 0.3), n(REST, 0.15),
  n(G4, 0.2), n(Bb4, 0.2), n(D5, 0.3), n(Eb5, 0.3),
  n(C5, 0.4), n(REST, 0.2),
];

const BASS_14: Note[] = [
  n(G4, 0.4), n(REST, 0.2), n(Eb4, 0.4), n(REST, 0.2),
  n(Ab4, 0.4), n(REST, 0.2), n(G4, 0.4), n(REST, 0.2),
];

/** Level 15 (403): Foggy deli — haunting minor */
const MELODY_15: Note[] = [
  n(E4, 0.4), n(REST, 0.2), n(A4, 0.3), n(Ab4, 0.3),
  n(G4, 0.3), n(E4, 0.4), n(REST, 0.3),
  n(D4, 0.3), n(E4, 0.3), n(G4, 0.3), n(A4, 0.3),
  n(Ab4, 0.4), n(REST, 0.2),
  n(E4, 0.3), n(G4, 0.3), n(Ab4, 0.3), n(A4, 0.3),
  n(G4, 0.4), n(E4, 0.5), n(REST, 0.3),
];

const BASS_15: Note[] = [
  n(A4, 0.6), n(REST, 0.4), n(G4, 0.6), n(REST, 0.4),
  n(Ab4, 0.6), n(REST, 0.4), n(A4, 0.6), n(REST, 0.4),
];

/** Level 16 (404): Deli Inferno — intense boss music */
const MELODY_16: Note[] = [
  n(A4, 0.15), n(A4, 0.15), n(C5, 0.15), n(E5, 0.15),
  n(A5, 0.25), n(REST, 0.1),
  n(G5, 0.15), n(E5, 0.15), n(C5, 0.15), n(A4, 0.2),
  n(REST, 0.1),
  n(Ab4, 0.15), n(C5, 0.15), n(Eb5, 0.15), n(Ab4, 0.2),
  n(REST, 0.1),
  n(G4, 0.15), n(B4, 0.15), n(D5, 0.15), n(G5, 0.25),
  n(REST, 0.1),
  n(A5, 0.2), n(G5, 0.2), n(E5, 0.2), n(C5, 0.2),
  n(A4, 0.4), n(REST, 0.2),
];

const BASS_16: Note[] = [
  n(A4, 0.3), n(A4, 0.3), n(Ab4, 0.3), n(Ab4, 0.3),
  n(G4, 0.3), n(G4, 0.3), n(A4, 0.3), n(A4, 0.3),
  n(F4, 0.3), n(E4, 0.3), n(A4, 0.3), n(A4, 0.3),
];

/** All level music data indexed by level id */
const LEVEL_MUSIC: Record<number, { melody: Note[]; bass: Note[] }> = {
  /* World 1: Snack Aisle */
  101: { melody: MELODY_1, bass: BASS_1 },
  102: { melody: MELODY_2, bass: BASS_2 },
  103: { melody: MELODY_3, bass: BASS_3 },
  104: { melody: MELODY_4, bass: BASS_4 },
  /* World 2: Frozen Foods */
  201: { melody: MELODY_5, bass: BASS_5 },
  202: { melody: MELODY_6, bass: BASS_6 },
  203: { melody: MELODY_7, bass: BASS_7 },
  204: { melody: MELODY_8, bass: BASS_8 },
  /* World 3: Produce */
  301: { melody: MELODY_9, bass: BASS_9 },
  302: { melody: MELODY_10, bass: BASS_10 },
  303: { melody: MELODY_11, bass: BASS_11 },
  304: { melody: MELODY_12, bass: BASS_12 },
  /* World 4: Deli */
  401: { melody: MELODY_13, bass: BASS_13 },
  402: { melody: MELODY_14, bass: BASS_14 },
  403: { melody: MELODY_15, bass: BASS_15 },
  404: { melody: MELODY_16, bass: BASS_16 },
};

/* ---- Playback engine ---- */

let audioCtx: AudioContext | null = null;
let melodyTimer: ReturnType<typeof setTimeout> | null = null;
let bassTimer: ReturnType<typeof setTimeout> | null = null;
let isPlaying = false;
let masterGain: GainNode | null = null;
let _muted = false;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(_muted ? 0 : 0.12, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

function getMasterGain(): GainNode {
  getCtx();
  return masterGain!;
}

/** Play a single note on an oscillator */
function playNote(
  ctx: AudioContext,
  dest: AudioNode,
  type: OscillatorType,
  freq: number,
  duration: number,
  volume: number,
): void {
  if (freq === 0) return; /* rest */
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  /* Quick attack/release for that crisp 8-bit feel */
  gain.gain.setValueAtTime(volume, ctx.currentTime + duration * 0.8);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

/** Schedule a looping sequence of notes */
function loopSequence(
  notes: Note[],
  type: OscillatorType,
  volume: number,
  onTimer: (id: ReturnType<typeof setTimeout>) => void,
): void {
  let index = 0;

  function scheduleNext(): void {
    if (!isPlaying) return;
    const ctx = getCtx();
    const dest = getMasterGain();
    const note = notes[index % notes.length];
    playNote(ctx, dest, type, note.freq, note.dur, volume);
    index++;
    const id = setTimeout(scheduleNext, note.dur * 1000);
    onTimer(id);
  }

  scheduleNext();
}

/** Start background music for a given level */
export function startMusic(levelId: number): void {
  stopMusic();

  const data = LEVEL_MUSIC[levelId];
  if (!data) return;

  /* Ensure AudioContext is resumed (browser autoplay policy) */
  const ctx = getCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  isPlaying = true;

  /* Melody — square wave, classic chiptune lead */
  loopSequence(data.melody, 'square', 0.35, (id) => {
    melodyTimer = id;
  });

  /* Bass — triangle wave, warm low end */
  loopSequence(data.bass, 'triangle', 0.5, (id) => {
    bassTimer = id;
  });
}

/** Stop all background music */
export function stopMusic(): void {
  isPlaying = false;
  if (melodyTimer) { clearTimeout(melodyTimer); melodyTimer = null; }
  if (bassTimer) { clearTimeout(bassTimer); bassTimer = null; }
}

/* ================================================================
 *  CHAMPION FANFARE — plays once when all levels are beaten!
 *  Epic multi-voice 8-bit victory theme (non-looping).
 * ================================================================ */

/** Schedule a one-shot sequence (no loop) */
function playSequenceOnce(
  notes: Note[],
  type: OscillatorType,
  volume: number,
  delayMs: number,
): void {
  let offset = delayMs;

  for (const note of notes) {
    if (note.freq !== 0) {
      const capturedOffset = offset;
      setTimeout(() => {
        try {
          const ctx = getCtx();
          const dest = getMasterGain();
          playNote(ctx, dest, type, note.freq, note.dur, volume);
        } catch { /* */ }
      }, capturedOffset);
    }
    offset += note.dur * 1000;
  }
}

/** Epic champion fanfare — triumphant multi-part theme */
export function playChampionFanfare(): void {
  stopMusic();

  const ctx = getCtx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  /* === Part 1: Bold brass-style opening (square wave) === */
  const fanfareLead: Note[] = [
    // Dramatic opening — da da da DAAA
    n(G5, 0.15), n(G5, 0.15), n(G5, 0.15), n(C6, 0.5),
    n(REST, 0.1),
    // Rising phrase
    n(E5, 0.15), n(G5, 0.15), n(C6, 0.15), n(E6, 0.5),
    n(REST, 0.15),
    // Triumphant melody
    n(E6, 0.2), n(D6, 0.2), n(E6, 0.2), n(G6, 0.5),
    n(REST, 0.1),
    n(E6, 0.2), n(D6, 0.2), n(C6, 0.3),
    n(REST, 0.1),
    // Repeat with variation
    n(G5, 0.15), n(A5, 0.15), n(C6, 0.15), n(E6, 0.4),
    n(D6, 0.2), n(C6, 0.2), n(D6, 0.2), n(E6, 0.4),
    n(REST, 0.15),
    // Grand finale ascending run
    n(C5, 0.12), n(D5, 0.12), n(E5, 0.12), n(F5, 0.12),
    n(G5, 0.12), n(A5, 0.12), n(C6, 0.12), n(D6, 0.12),
    n(E6, 0.15), n(G6, 0.7),
    n(REST, 0.2),
    // Final chord stabs
    n(C6, 0.3), n(REST, 0.08),
    n(C6, 0.3), n(REST, 0.08),
    n(C6, 0.6),
  ];

  /* === Part 2: Harmony (triangle wave, slightly delayed) === */
  const fanfareHarmony: Note[] = [
    n(E5, 0.15), n(E5, 0.15), n(E5, 0.15), n(G5, 0.5),
    n(REST, 0.1),
    n(C5, 0.15), n(E5, 0.15), n(G5, 0.15), n(C6, 0.5),
    n(REST, 0.15),
    n(C6, 0.2), n(B4, 0.2), n(C6, 0.2), n(E6, 0.5),
    n(REST, 0.1),
    n(C6, 0.2), n(B4, 0.2), n(G5, 0.3),
    n(REST, 0.1),
    n(E5, 0.15), n(F5, 0.15), n(G5, 0.15), n(C6, 0.4),
    n(B4, 0.2), n(A4, 0.2), n(B4, 0.2), n(C6, 0.4),
    n(REST, 0.15),
    // Ascending harmony
    n(G4, 0.12), n(A4, 0.12), n(C5, 0.12), n(D5, 0.12),
    n(E5, 0.12), n(F5, 0.12), n(G5, 0.12), n(A5, 0.12),
    n(C6, 0.15), n(E6, 0.7),
    n(REST, 0.2),
    n(G5, 0.3), n(REST, 0.08),
    n(G5, 0.3), n(REST, 0.08),
    n(G5, 0.6),
  ];

  /* === Part 3: Deep bass (triangle wave) === */
  const fanfareBass: Note[] = [
    n(C4, 0.45), n(C4, 0.45), n(C4, 0.5),
    n(REST, 0.1),
    n(C4, 0.45), n(E4, 0.45), n(G4, 0.5),
    n(REST, 0.15),
    n(C4, 0.4), n(G4, 0.4), n(C4, 0.4), n(G4, 0.5),
    n(REST, 0.1),
    n(F4, 0.4), n(G4, 0.3),
    n(REST, 0.1),
    n(C4, 0.45), n(D4, 0.45), n(E4, 0.4),
    n(F4, 0.4), n(G4, 0.4), n(A4, 0.4),
    n(REST, 0.15),
    // Bass run under the ascending lead
    n(C4, 0.24), n(C4, 0.24), n(C4, 0.24), n(C4, 0.24),
    n(G4, 0.24), n(G4, 0.24), n(G4, 0.24), n(G4, 0.24),
    n(C4, 0.15), n(C4, 0.7),
    n(REST, 0.2),
    n(C4, 0.3), n(REST, 0.08),
    n(C4, 0.3), n(REST, 0.08),
    n(C4, 0.6),
  ];

  /* Play all three voices in parallel */
  playSequenceOnce(fanfareLead, 'square', 0.35, 0);
  playSequenceOnce(fanfareHarmony, 'triangle', 0.3, 0);
  playSequenceOnce(fanfareBass, 'triangle', 0.45, 0);
}

/** Toggle mute — returns new mute state */
export function toggleMusicMute(): boolean {
  _muted = !_muted;
  if (masterGain && audioCtx) {
    masterGain.gain.setValueAtTime(_muted ? 0 : 0.12, audioCtx.currentTime);
  }
  return _muted;
}

/** Get current mute state */
export function isMusicMuted(): boolean {
  return _muted;
}
