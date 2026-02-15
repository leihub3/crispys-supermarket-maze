/**
 * App — Main game shell: title, world map, gameplay, D-pad, and game-over flow.
 */

import { useState, useCallback, useEffect } from 'react';
import { GameBoard } from '@/components/GameBoard';
import { ScoreBoard } from '@/components/ScoreBoard';
import { GameOverScreen } from '@/components/GameOverScreen';
import { WorldMap } from '@/components/WorldMap';
import { StickerAlbum } from '@/components/StickerAlbum';
import { TouchJoystick } from '@/components/TouchJoystick';
import { useGameState } from '@/hooks/useGameState';
import { usePersistence } from '@/hooks/usePersistence';
import { EndlessMode } from '@/components/EndlessMode';
import { CharacterSelect } from '@/components/CharacterSelect';
import { getNextLevelId } from '@/game/levels';
import { getCharacterById } from '@/game/characters';
import { buildDailyLevel, getTodayString } from '@/game/dailyChallenge';
import { getStickerForLevel } from '@/game/stickers';
import { stopMusic, toggleMusicMute, isMusicMuted } from '@/game/music';
import { useGamepadDebug } from '@/hooks/useGamepad';
import type { GameMode } from '@/types/game';
import styles from './App.module.scss';

type Screen = 'menu' | 'playing' | 'endless' | 'daily';

export function App(): JSX.Element {
  const [screen, setScreen] = useState<Screen>('menu');
  const [muted, setMuted] = useState(isMusicMuted);

  /* Gamepad debug — logs all input to the console & shows connection status */
  const gamepadConnected = useGamepadDebug();
  const [showAlbum, setShowAlbum] = useState(false);
  const [showCharSelect, setShowCharSelect] = useState(false);
  const [showMpPicker, setShowMpPicker] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>('solo');
  const { state, level, handleDirection, handleDirectionP2, restart, nextLevel, loadLevel } = useGameState();
  const { saveData, saveLevelScore, addSticker, setEndlessBest, addDailyCompletion, selectCharacter, selectCharacter2, getTotalStars } = usePersistence();
  const selectedChar = getCharacterById(saveData?.selectedCharacter ?? 'kid');
  const selectedChar2 = getCharacterById(saveData?.selectedCharacter2 ?? 'kid');
  const [charSelectPlayer, setCharSelectPlayer] = useState<1 | 2>(1);
  const [showHamburger, setShowHamburger] = useState(false);

  /* Auto-save sticker when collected in a won level */
  useEffect(() => {
    if (state.status === 'won' && state.stickerCollected) {
      const stk = getStickerForLevel(state.currentLevel);
      if (stk) addSticker(stk.id);
    }
  }, [state.status, state.stickerCollected, state.currentLevel, addSticker]);

  /* Auto-save daily completion */
  useEffect(() => {
    if (screen === 'daily' && state.status === 'won') {
      addDailyCompletion(getTodayString());
    }
  }, [screen, state.status, addDailyCompletion]);

  const startLevel = (id: number, mode?: GameMode) => {
    const m = mode ?? gameMode;
    loadLevel(id, m);
    setScreen('playing');
  };

  const handleBackToMenu = useCallback(() => {
    stopMusic();
    setScreen('menu');
  }, []);

  const handleToggleMute = useCallback(() => {
    const nowMuted = toggleMusicMute();
    setMuted(nowMuted);
  }, []);

  const handleNextLevel = () => {
    const nextId = getNextLevelId(state.currentLevel);
    if (nextId !== null) {
      nextLevel();
    } else {
      stopMusic();
      setScreen('menu');
    }
  };

  /* Save score when level is won */
  const handleRestart = useCallback(() => {
    restart();
  }, [restart]);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          🛒 Crispy&apos;s Supermarket Maze
        </h1>
        {gamepadConnected && (
          <span className={styles.gamepadBadge} title="Gamepad connected — check browser console (F12) for input debug logs">
            🎮
          </span>
        )}
        {screen === 'playing' && (
          <button type="button" className={styles.menuBtn} onClick={handleBackToMenu}>
            ← Menu
          </button>
        )}
        {screen === 'playing' && (
          <button
            type="button"
            className={styles.muteBtn}
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute music' : 'Mute music'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        )}
      </header>

      {screen === 'menu' && (
        <>
          {/* Mobile: hamburger opens drawer; Desktop: full action row */}
          <div className={styles.menuActions}>
            <button
              type="button"
              className={styles.hamburgerBtn}
              onClick={() => setShowHamburger(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
            <div className={styles.menuActionsRow}>
              <button type="button" className={styles.albumBtn} onClick={() => setShowAlbum(true)}>
                ⭐ Sticker Album
              </button>
              <button type="button" className={styles.endlessBtn} onClick={() => setScreen('endless')}>
                🔄 Endless Mode
              </button>
              <button type="button" className={styles.albumBtn} onClick={() => { setCharSelectPlayer(1); setShowCharSelect(true); }}>
                {selectedChar.emoji} P1 Character
              </button>
              <button type="button" className={styles.albumBtn} onClick={() => { setCharSelectPlayer(2); setShowCharSelect(true); }}>
                {selectedChar2.emoji} P2 Character
              </button>
              <button
                type="button"
                className={styles.dailyBtn}
                onClick={() => {
                  const daily = buildDailyLevel();
                  loadLevel(daily);
                  setScreen('daily');
                }}
              >
                📅 Daily Challenge
                {saveData?.dailyCompletions.includes(getTodayString()) && ' ✅'}
              </button>
              <button
                type="button"
                className={styles.mpBtn}
                onClick={() => setShowMpPicker(true)}
              >
                👥 Multiplayer
                {gameMode !== 'solo' && ` (${gameMode})`}
              </button>
            </div>
          </div>

          {/* Mobile drawer overlay */}
          {showHamburger && (
            <div
              className={styles.hamburgerOverlay}
              onClick={() => setShowHamburger(false)}
              onKeyDown={(e) => e.key === 'Escape' && setShowHamburger(false)}
              role="button"
              tabIndex={0}
              aria-label="Close menu"
            >
              <div
                className={styles.hamburgerDrawer}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <button type="button" className={styles.drawerClose} onClick={() => setShowHamburger(false)}>
                  ✕ Close
                </button>
                <button type="button" className={styles.drawerItem} onClick={() => { setShowAlbum(true); setShowHamburger(false); }}>
                  ⭐ Sticker Album
                </button>
                <button type="button" className={styles.drawerItem} onClick={() => { setScreen('endless'); setShowHamburger(false); }}>
                  🔄 Endless Mode
                </button>
                <button type="button" className={styles.drawerItem} onClick={() => { setCharSelectPlayer(1); setShowCharSelect(true); setShowHamburger(false); }}>
                  {selectedChar.emoji} P1 Character
                </button>
                <button type="button" className={styles.drawerItem} onClick={() => { setCharSelectPlayer(2); setShowCharSelect(true); setShowHamburger(false); }}>
                  {selectedChar2.emoji} P2 Character
                </button>
                <button
                  type="button"
                  className={styles.drawerItem}
                  onClick={() => {
                    const daily = buildDailyLevel();
                    loadLevel(daily);
                    setScreen('daily');
                    setShowHamburger(false);
                  }}
                >
                  📅 Daily Challenge {saveData?.dailyCompletions.includes(getTodayString()) && '✅'}
                </button>
                <button type="button" className={styles.drawerItem} onClick={() => { setShowMpPicker(true); setShowHamburger(false); }}>
                  👥 Multiplayer {gameMode !== 'solo' && `(${gameMode})`}
                </button>
              </div>
            </div>
          )}

          {showMpPicker && (
            <div className={styles.mpOverlay}>
              <div className={styles.mpCard}>
                <h3>Choose Mode</h3>
                <button
                  type="button"
                  className={`${styles.mpOption} ${gameMode === 'solo' ? styles.mpActive : ''}`}
                  onClick={() => { setGameMode('solo'); setShowMpPicker(false); }}
                >
                  🧒 Solo
                </button>
                <button
                  type="button"
                  className={`${styles.mpOption} ${gameMode === 'coop' ? styles.mpActive : ''}`}
                  onClick={() => { setGameMode('coop'); setShowMpPicker(false); }}
                >
                  🤝 Co-op (P1: Arrows, P2: WASD)
                </button>
                <button
                  type="button"
                  className={`${styles.mpOption} ${gameMode === 'versus' ? styles.mpActive : ''}`}
                  onClick={() => { setGameMode('versus'); setShowMpPicker(false); }}
                >
                  ⚔️ Versus (P1: Arrows, P2: WASD)
                </button>
                <button type="button" className={styles.mpClose} onClick={() => setShowMpPicker(false)}>
                  Close
                </button>
              </div>
            </div>
          )}
          <WorldMap onSelect={startLevel} saveData={saveData} />
          {showAlbum && (
            <StickerAlbum
              collectedStickers={saveData?.collectedStickers ?? []}
              onClose={() => setShowAlbum(false)}
            />
          )}
          {showCharSelect && (
            <CharacterSelect
              totalStars={getTotalStars()}
              selectedCharacterId={
                charSelectPlayer === 1
                  ? (saveData?.selectedCharacter ?? 'kid')
                  : (saveData?.selectedCharacter2 ?? 'kid')
              }
              unlockedCharacterIds={saveData?.unlockedCharacters ?? ['kid']}
              onSelect={(id) => {
                if (charSelectPlayer === 1) selectCharacter(id);
                else selectCharacter2(id);
                setShowCharSelect(false);
              }}
              onClose={() => setShowCharSelect(false)}
              playerLabel={charSelectPlayer === 1 ? 'Player 1' : 'Player 2'}
            />
          )}
        </>
      )}

      {screen === 'playing' && (
        <>
          <main className={styles.main}>
            <aside className={styles.sidebar}>
              <ScoreBoard
                state={state}
                level={level}
                personalBest={saveData?.highScores[String(state.currentLevel)] ?? null}
              />
            </aside>
            <section className={styles.gameArea}>
              <GameBoard
                state={state}
                level={level}
                onDirection={handleDirection}
                onDirection2={gameMode !== 'solo' ? handleDirectionP2 : undefined}
                onRestart={handleRestart}
                onMenu={handleBackToMenu}
                playerEmoji={selectedChar.emoji}
                player2Emoji={gameMode !== 'solo' ? selectedChar2.emoji : undefined}
              />
              {gameMode !== 'solo' ? (
                <div className={styles.dpadDual}>
                  <TouchJoystick
                    onDirection={handleDirection}
                    disabled={state.status !== 'playing'}
                    side="left"
                    label="Player 1 controls"
                  />
                  <TouchJoystick
                    onDirection={handleDirectionP2}
                    disabled={state.status !== 'playing'}
                    side="right"
                    label="Player 2 controls"
                  />
                </div>
              ) : (
                <div className={styles.dpadWrapper}>
                  <TouchJoystick
                    onDirection={handleDirection}
                    disabled={state.status !== 'playing'}
                  />
                </div>
              )}
            </section>
          </main>

          {state.status !== 'playing' && (
            <GameOverScreen
              status={state.status}
              currentLevel={state.currentLevel}
              collectedSnacks={state.collectedSnacks}
              totalSnacks={state.totalRequiredSnacks}
              bonusPoints={state.bonusPoints}
              elapsedSeconds={state.elapsedSeconds}
              onRestart={handleRestart}
              onNextLevel={handleNextLevel}
              onSaveScore={saveLevelScore}
              gameState={state}
              levelConfig={level}
              gameMode={gameMode}
            />
          )}
        </>
      )}

      {screen === 'daily' && (
        <>
          <main className={styles.main}>
            <aside className={styles.sidebar}>
              <ScoreBoard state={state} level={level} />
            </aside>
            <section className={styles.gameArea}>
              <GameBoard state={state} level={level} onDirection={handleDirection} onRestart={() => loadLevel(buildDailyLevel())} onMenu={handleBackToMenu} playerEmoji={selectedChar.emoji} />
              <div className={styles.dpadWrapper}>
                <TouchJoystick onDirection={handleDirection} disabled={state.status !== 'playing'} />
              </div>
            </section>
          </main>

          {state.status !== 'playing' && (
            <GameOverScreen
              status={state.status}
              currentLevel={state.currentLevel}
              collectedSnacks={state.collectedSnacks}
              totalSnacks={state.totalRequiredSnacks}
              bonusPoints={state.bonusPoints}
              elapsedSeconds={state.elapsedSeconds}
              onRestart={() => { loadLevel(buildDailyLevel()); }}
              onNextLevel={handleBackToMenu}
              gameState={state}
              levelConfig={level}
              isSpecialMode
            />
          )}
        </>
      )}

      {screen === 'endless' && (
        <EndlessMode
          onBack={() => setScreen('menu')}
          bestWave={saveData?.endlessBestWave ?? 0}
          onNewBest={setEndlessBest}
        />
      )}
    </div>
  );
}
