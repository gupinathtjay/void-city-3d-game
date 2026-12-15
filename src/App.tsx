import React, { useEffect, useRef, useState, useCallback } from 'react';
import { VoidCityEngine } from './game/voidCityEngine';
import { HUD } from './components/HUD';
import { MainMenu } from './components/MainMenu';
import { PauseMenu } from './components/PauseMenu';
import { ResultsModal } from './components/ResultsModal';
import { SettingsModal } from './components/SettingsModal';
import { SkinsModal } from './components/SkinsModal';
import { GodotHubModal } from './components/GodotHubModal';
import { VirtualJoystick } from './components/VirtualJoystick';
import { StorageService } from './services/storage';
import { soundEngine } from './services/audio';
import {
  EatFeedItem,
  GameMode,
  GameSettings,
  MatchResult,
  PlayerStats,
} from './types/game';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<VoidCityEngine | null>(null);

  // Persistent settings & stats
  const [settings, setSettings] = useState<GameSettings>(() => StorageService.loadSettings());
  const [stats, setStats] = useState<PlayerStats>(() => StorageService.loadStats());

  // Game UI State
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'paused' | 'results'>('menu');
  const [currentMode, setCurrentMode] = useState<GameMode>('classic');

  // Live match variables
  const [score, setScore] = useState<number>(0);
  const [radius, setRadius] = useState<number>(1.15);
  const [tier, setTier] = useState<number>(1);
  const [timeLeft, setTimeLeft] = useState<number>(120);
  const [leaderboard, setLeaderboard] = useState<
    Array<{
      id: string;
      name: string;
      isPlayer: boolean;
      score: number;
      radius: number;
      tier: number;
      rank: number;
    }>
  >([]);
  const [eatFeed, setEatFeed] = useState<EatFeedItem[]>([]);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);

  // Performance diagnostics
  const [fps, setFps] = useState<number>(60);
  const [drawCalls, setDrawCalls] = useState<number>(0);
  const [objectCount, setObjectCount] = useState<number>(0);

  // Hole positions for minimap radar
  const [playerPos, setPlayerPos] = useState({ x: 0, z: 0 });
  const [aiPositions, setAiPositions] = useState<
    Array<{ x: number; z: number; isPlayer: boolean; radius: number }>
  >([]);

  // Modals
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showSkins, setShowSkins] = useState<boolean>(false);
  const [showGodotHub, setShowGodotHub] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Feed message adder with auto timeout
  const addFeedMessage = useCallback((text: string, color: string) => {
    const item: EatFeedItem = {
      id: Math.random().toString(),
      text,
      color,
      timestamp: Date.now(),
    };
    setEatFeed((prev) => [...prev.slice(-4), item]);
    setTimeout(() => {
      setEatFeed((prev) => prev.filter((i) => i.id !== item.id));
    }, 3200);
  }, []);

  // Initialize or start match
  const handleStartGame = useCallback(
    (mode: GameMode) => {
      soundEngine.init();
      soundEngine.setVolumes(
        isMuted ? 0 : settings.masterVolume,
        settings.sfxVolume,
        settings.musicVolume
      );
      soundEngine.playClickSound();

      setCurrentMode(mode);
      setGameState('playing');
      setScore(0);
      setRadius(1.15);
      setTier(1);
      setEatFeed([]);
      setMatchResult(null);

      if (!canvasMountRef.current) return;

      if (engineRef.current) {
        engineRef.current.dispose();
      }

      engineRef.current = new VoidCityEngine(
        canvasMountRef.current,
        mode,
        settings,
        {
          onScoreUpdate: (newScore, newRadius, newTier) => {
            setScore(newScore);
            setRadius(newRadius);
            setTier(newTier);
          },
          onTimeUpdate: (t) => {
            setTimeLeft(t);
          },
          onLeaderboardUpdate: (lb) => {
            setLeaderboard(lb);
          },
          onPositionsUpdate: (pPos, aPos) => {
            setPlayerPos(pPos);
            setAiPositions(aPos);
          },
          onPauseToggle: (isPaused) => {
            setGameState(isPaused ? 'paused' : 'playing');
          },
          onFeedMessage: (text, color) => {
            addFeedMessage(text, color);
          },
          onMatchComplete: (result) => {
            setMatchResult(result);
            setGameState('results');
            const updated = StorageService.recordMatchEnd(
              result.mode,
              result.score,
              result.rank,
              result.objectsEaten,
              result.maxRadius
            );
            setStats(updated);
          },
          onFpsUpdate: (currentFps, calls, objs) => {
            setFps(currentFps);
            setDrawCalls(calls);
            setObjectCount(objs);
          },
        }
      );
    },
    [settings, isMuted, addFeedMessage]
  );

  // Pause toggle
  const handlePauseToggle = useCallback(() => {
    soundEngine.playClickSound();
    if (!engineRef.current) return;
    const isNowPaused = engineRef.current.togglePause();
    setGameState(isNowPaused ? 'paused' : 'playing');
  }, []);

  // Restart match
  const handleRestart = useCallback(() => {
    soundEngine.playClickSound();
    if (engineRef.current) {
      engineRef.current.restartMatch();
      setGameState('playing');
      setScore(0);
      setRadius(1.15);
      setTier(1);
      setEatFeed([]);
      setMatchResult(null);
    } else {
      handleStartGame(currentMode);
    }
  }, [currentMode, handleStartGame]);

  // Return to menu
  const handleQuitToMenu = useCallback(() => {
    soundEngine.playClickSound();
    if (engineRef.current) {
      if (score > 0) {
        const updated = StorageService.recordMatchEnd(
          currentMode,
          score,
          leaderboard.find((l) => l.isPlayer)?.rank || 1,
          engineRef.current.playerState.objectsEaten,
          radius
        );
        setStats(updated);
      }
      engineRef.current.dispose();
      engineRef.current = null;
    }
    setGameState('menu');
  }, [score, currentMode, leaderboard, radius]);

  // Update Settings
  const handleUpdateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    StorageService.saveSettings(newSettings);
    soundEngine.setVolumes(
      isMuted ? 0 : newSettings.masterVolume,
      newSettings.sfxVolume,
      newSettings.musicVolume
    );
    if (engineRef.current) {
      engineRef.current.applySettings(newSettings);
    }
  };

  // Toggle Mute
  const handleToggleMute = () => {
    soundEngine.init();
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    soundEngine.setVolumes(
      nextMute ? 0 : settings.masterVolume,
      settings.sfxVolume,
      settings.musicVolume
    );
  };

  // Select Skin
  const handleSelectSkin = (skinId: string) => {
    handleUpdateSettings({ ...settings, selectedSkinId: skinId });
    if (engineRef.current) {
      engineRef.current.updateSkin(skinId);
    }
    soundEngine.playClickSound();
  };

  // Window resize observer
  useEffect(() => {
    const handleResize = () => {
      if (engineRef.current && canvasMountRef.current) {
        engineRef.current.resize(
          canvasMountRef.current.clientWidth,
          canvasMountRef.current.clientHeight
        );
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.dispose();
      }
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans">
      {/* 3D WebGL Canvas Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 w-full h-full z-0 cursor-crosshair"
      />

      {/* Main Menu */}
      {gameState === 'menu' && (
        <MainMenu
          onStartGame={handleStartGame}
          onOpenSkins={() => setShowSkins(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenGodotHub={() => setShowGodotHub(true)}
          stats={stats}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* In-Game HUD */}
      {(gameState === 'playing' || gameState === 'paused') && (
        <HUD
          score={score}
          radius={radius}
          tier={tier}
          timeLeft={timeLeft}
          mode={currentMode}
          leaderboard={leaderboard}
          eatFeed={eatFeed}
          onPauseToggle={handlePauseToggle}
          showFps={settings.showFps}
          fps={fps}
          drawCalls={drawCalls}
          objectCount={objectCount}
          playerPos={playerPos}
          aiPositions={aiPositions}
        />
      )}

      {/* Virtual Touch Joystick */}
      {(gameState === 'playing' || gameState === 'paused') && (
        <VirtualJoystick
          enabled={settings.touchControls}
          onMove={(vx, vz) => {
            if (engineRef.current) {
              engineRef.current.setTouchInput(vx, vz);
            }
          }}
        />
      )}

      {/* Pause Menu */}
      {gameState === 'paused' && (
        <PauseMenu
          onResume={handlePauseToggle}
          onRestart={handleRestart}
          onOpenSettings={() => setShowSettings(true)}
          onQuitToMenu={handleQuitToMenu}
        />
      )}

      {/* Results Modal */}
      {gameState === 'results' && matchResult && (
        <ResultsModal
          result={matchResult}
          bestScore={
            currentMode === 'classic'
              ? stats.bestClassicScore
              : stats.bestEndlessScore
          }
          onPlayAgain={handleRestart}
          onMainMenu={handleQuitToMenu}
        />
      )}

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Skins Wardrobe Modal */}
      {showSkins && (
        <SkinsModal
          currentSkinId={settings.selectedSkinId}
          unlockedSkinIds={stats.unlockedSkins}
          onSelectSkin={handleSelectSkin}
          onClose={() => setShowSkins(false)}
        />
      )}

      {/* Godot 4.x Engine Hub & Exporter */}
      {showGodotHub && (
        <GodotHubModal onClose={() => setShowGodotHub(false)} />
      )}
    </div>
  );
}
