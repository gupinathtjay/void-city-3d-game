import React from 'react';
import {
  Play,
  Compass,
  Infinity as InfinityIcon,
  Sparkles,
  Settings,
  Code2,
  Trophy,
  Flame,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameMode, PlayerStats } from '../types/game';

interface MainMenuProps {
  onStartGame: (mode: GameMode) => void;
  onOpenSkins: () => void;
  onOpenSettings: () => void;
  onOpenGodotHub: () => void;
  stats: PlayerStats;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onOpenSkins,
  onOpenSettings,
  onOpenGodotHub,
  stats,
  isMuted,
  onToggleMute,
}) => {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-between p-6 md:p-10 bg-slate-950/85 backdrop-blur-md select-none overflow-y-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between w-full max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
          <span className="text-xs font-mono font-bold tracking-widest uppercase text-cyan-400">
            Godot 4.x & WebGL Engine
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMute}
            aria-label="Toggle Audio Mute"
            className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white transition shadow-lg cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5 text-cyan-400" />}
          </button>
          <button
            onClick={onOpenSettings}
            aria-label="Open Settings"
            className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white transition shadow-lg cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="my-auto max-w-4xl mx-auto text-center py-6 flex flex-col items-center">
        {/* Title Logo */}
        <div className="relative inline-block mb-3">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-cyan-400 via-indigo-200 to-purple-500 drop-shadow-2xl">
            VOID CITY
          </h1>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
        </div>

        <p className="text-slate-300 text-sm md:text-base max-w-xl mx-auto font-medium mb-8">
          Spawn as a microscopic black hole in a bustling metropolis. Consume small coins, streetlights, cars, and skyscrapers to swallow the entire city before time runs out!
        </p>

        {/* Game Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full mb-8">
          {/* Classic Mode */}
          <div
            onClick={() => onStartGame('classic')}
            className="group relative bg-gradient-to-b from-slate-900/90 to-slate-900/60 hover:from-cyan-950/60 hover:to-slate-900 border border-slate-700 hover:border-cyan-400/80 rounded-3xl p-6 text-left transition-all duration-300 shadow-xl hover:shadow-cyan-500/20 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors">
                  <Play className="w-6 h-6 fill-current" />
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 font-bold border border-cyan-500/30">
                  120s Match
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mb-1.5 group-hover:text-cyan-300 transition-colors">
                Classic Mode
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Compete against 5 adaptive AI black holes. Climb the live leaderboard and secure the #1 spot!
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-semibold text-cyan-400">
              <span>Best: {stats.bestClassicScore.toLocaleString()} pts</span>
              <span className="group-hover:translate-x-1 transition-transform">Play &rarr;</span>
            </div>
          </div>

          {/* Practice Mode */}
          <div
            onClick={() => onStartGame('practice')}
            className="group relative bg-gradient-to-b from-slate-900/90 to-slate-900/60 hover:from-emerald-950/60 hover:to-slate-900 border border-slate-700 hover:border-emerald-400/80 rounded-3xl p-6 text-left transition-all duration-300 shadow-xl hover:shadow-emerald-500/20 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                  <Compass className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30">
                  Solo / No AI
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mb-1.5 group-hover:text-emerald-300 transition-colors">
                Practice Mode
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Stress-free open sandbox. Learn object size thresholds, explore districts, and master hole physics.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-semibold text-emerald-400">
              <span>Free Exploration</span>
              <span className="group-hover:translate-x-1 transition-transform">Explore &rarr;</span>
            </div>
          </div>

          {/* Endless Mode */}
          <div
            onClick={() => onStartGame('endless')}
            className="group relative bg-gradient-to-b from-slate-900/90 to-slate-900/60 hover:from-purple-950/60 hover:to-slate-900 border border-slate-700 hover:border-purple-400/80 rounded-3xl p-6 text-left transition-all duration-300 shadow-xl hover:shadow-purple-500/20 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/30 group-hover:bg-purple-500 group-hover:text-slate-950 transition-colors">
                  <InfinityIcon className="w-6 h-6" />
                </span>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 font-bold border border-purple-500/30">
                  Unlimited
                </span>
              </div>
              <h2 className="text-xl font-bold text-white mb-1.5 group-hover:text-purple-300 transition-colors">
                Endless Mode
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                No timer. Continuous consumption with respawning street props and escalating opponent difficulty!
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs font-semibold text-purple-400">
              <span>Best: {stats.bestEndlessScore.toLocaleString()} pts</span>
              <span className="group-hover:translate-x-1 transition-transform">Devour &rarr;</span>
            </div>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex flex-wrap items-center justify-center gap-6 py-3 px-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Total Wins: <strong className="text-white">{stats.totalWins}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-400" />
            <span>Objects Consumed: <strong className="text-white">{stats.totalObjectsEaten.toLocaleString()}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Max Radius: <strong className="text-white">{stats.maxRadiusAchieved.toFixed(1)}m</strong></span>
          </div>
        </div>
      </div>

      {/* Bottom Bar Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 w-full max-w-6xl mx-auto pt-4 border-t border-slate-800/80">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSkins}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-sm font-semibold text-slate-200 hover:text-white transition shadow-md cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Hole Skins</span>
          </button>

          <button
            onClick={onOpenGodotHub}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-900/50 to-indigo-900/50 hover:from-blue-800/60 hover:to-indigo-800/60 border border-blue-500/40 text-sm font-semibold text-blue-200 hover:text-white transition shadow-md cursor-pointer"
          >
            <Code2 className="w-4 h-4 text-cyan-400" />
            <span>Godot 4.x Project & Export Hub</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Controls: WASD / Arrow Keys | Mouse Steer | Touch Ready
        </div>
      </div>
    </div>
  );
};
