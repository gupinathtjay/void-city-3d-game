import React, { useEffect, useRef } from 'react';
import { Pause, Trophy, Zap, Clock, ShieldAlert } from 'lucide-react';
import { EatFeedItem } from '../types/game';

interface HUDProps {
  score: number;
  radius: number;
  tier: number;
  timeLeft: number;
  mode: 'classic' | 'practice' | 'endless';
  leaderboard: Array<{
    id: string;
    name: string;
    isPlayer: boolean;
    score: number;
    radius: number;
    tier: number;
    rank: number;
  }>;
  eatFeed: EatFeedItem[];
  onPauseToggle: () => void;
  showFps: boolean;
  fps: number;
  drawCalls: number;
  objectCount: number;
  playerPos: { x: number; z: number };
  aiPositions: Array<{ x: number; z: number; isPlayer: boolean; radius: number }>;
}

export const HUD: React.FC<HUDProps> = ({
  score,
  radius,
  tier,
  timeLeft,
  mode,
  leaderboard,
  eatFeed,
  onPauseToggle,
  showFps,
  fps,
  drawCalls,
  objectCount,
  playerPos,
  aiPositions,
}) => {
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Player's current rank
  const playerRank = leaderboard.find((item) => item.isPlayer)?.rank || 1;

  // Format time mm:ss
  const minutes = Math.floor(timeLeft / 60);
  const seconds = Math.floor(timeLeft % 60);
  const timeString = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  const isTimeCritical = mode === 'classic' && timeLeft <= 15;

  // Tier progress to next tier
  // Tier thresholds: T1: 1.15->1.8, T2: 1.8->2.8, T3: 2.8->4.5, T4: 4.5->7.5, T5: 7.5->14.0
  const tierThresholds = [1.15, 1.8, 2.8, 4.5, 7.5, 14.0];
  const currentMin = tierThresholds[tier - 1] || 1.15;
  const currentMax = tierThresholds[tier] || 14.0;
  const tierProgress = Math.min(
    100,
    Math.max(0, ((radius - currentMin) / (currentMax - currentMin)) * 100)
  );

  // Draw 2D Radar Minimap
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 110;
    canvas.width = size;
    canvas.height = size;
    const half = size / 2;
    const mapScale = (size - 10) / 280; // maps -140..140 into canvas

    ctx.clearRect(0, 0, size, size);

    // City bounds box
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(71, 85, 105, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, size - 8, size - 8);

    // Grid avenues
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
    ctx.beginPath();
    ctx.moveTo(half, 4);
    ctx.lineTo(half, size - 4);
    ctx.moveTo(4, half);
    ctx.lineTo(size - 4, half);
    ctx.stroke();

    // Draw other holes
    for (const hole of aiPositions) {
      const cx = half + hole.x * mapScale;
      const cz = half + hole.z * mapScale;

      ctx.beginPath();
      ctx.arc(cx, cz, Math.max(2, hole.radius * 0.9), 0, Math.PI * 2);
      ctx.fillStyle = hole.isPlayer ? '#38bdf8' : '#f97316';
      ctx.fill();
    }

    // Draw player with distinct bright cyan marker
    const px = half + playerPos.x * mapScale;
    const pz = half + playerPos.z * mapScale;
    ctx.beginPath();
    ctx.arc(px, pz, Math.max(3.5, radius * 1.0), 0, Math.PI * 2);
    ctx.fillStyle = '#00f0ff';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [playerPos, aiPositions, radius]);

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-10 flex flex-col justify-between p-4 md:p-6">
      {/* Top Bar */}
      <div className="flex items-start justify-between w-full">
        {/* Left: Score & Hole Gauge */}
        <div className="flex flex-col gap-2">
          {/* Main Score Box */}
          <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-700/80 px-4 py-2.5 rounded-2xl shadow-xl backdrop-blur-md">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                Score
              </div>
              <div className="text-2xl font-black text-white tracking-tight">
                {score.toLocaleString()}
              </div>
            </div>

            {/* Rank badge */}
            <div className="ml-3 pl-3 border-l border-slate-700 flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-slate-400">Rank</span>
              <span
                className={`text-xl font-black ${
                  playerRank === 1
                    ? 'text-amber-400'
                    : playerRank === 2
                    ? 'text-slate-200'
                    : playerRank === 3
                    ? 'text-amber-600'
                    : 'text-cyan-400'
                }`}
              >
                #{playerRank}
              </span>
            </div>
          </div>

          {/* Hole Radius & Tier Gauge */}
          <div className="bg-slate-900/85 border border-slate-700/60 px-3.5 py-2 rounded-xl backdrop-blur-md w-56">
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-bold text-cyan-300 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-cyan-400" /> Tier {tier}
              </span>
              <span className="text-slate-400 font-mono text-[11px]">
                Ø {radius.toFixed(2)}m
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div
                className="bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${tierProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Match Timer */}
        {mode === 'classic' && (
          <div
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl border shadow-xl backdrop-blur-md transition-colors ${
              isTimeCritical
                ? 'bg-rose-950/90 border-rose-500 text-rose-300 animate-pulse'
                : 'bg-slate-900/90 border-slate-700/80 text-white'
            }`}
          >
            <Clock
              className={`w-5 h-5 ${isTimeCritical ? 'text-rose-400' : 'text-cyan-400'}`}
            />
            <span className="font-mono text-2xl font-black tracking-wider">
              {timeString}
            </span>
          </div>
        )}

        {mode === 'endless' && (
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-purple-500/50 bg-slate-900/90 shadow-xl backdrop-blur-md text-white">
            <Clock className="w-5 h-5 text-purple-400" />
            <span className="font-mono text-2xl font-black tracking-wider text-purple-300">
              {timeString}
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ml-1">
              Endless
            </span>
          </div>
        )}

        {mode === 'practice' && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl border border-emerald-500/50 bg-slate-900/90 shadow-xl backdrop-blur-md text-white">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xl font-bold tracking-wider text-emerald-300">
              {timeString}
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider ml-1">
              Practice
            </span>
          </div>
        )}

        {/* Right: Leaderboard, Radar & Controls */}
        <div className="flex flex-col items-end gap-3">
          {/* Top Controls row */}
          <div className="flex items-center gap-2 pointer-events-auto">
            {/* Diagnostic Telemetry pill */}
            {showFps && (
              <div className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-mono text-slate-300 flex items-center gap-2 backdrop-blur-md">
                <span className="text-emerald-400 font-bold">{fps} FPS</span>
                <span className="text-slate-600">|</span>
                <span>{drawCalls} calls</span>
                <span className="text-slate-600">|</span>
                <span>{objectCount} objs</span>
              </div>
            )}

            {/* Pause Button */}
            <button
              onClick={onPauseToggle}
              aria-label="Pause Game"
              className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white shadow-lg transition active:scale-95 cursor-pointer backdrop-blur-md"
            >
              <Pause className="w-5 h-5" />
            </button>
          </div>

          {/* Live Leaderboard */}
          <div className="bg-slate-900/85 border border-slate-700/60 rounded-2xl p-3 shadow-xl backdrop-blur-md w-52">
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
              <span>Leaderboard</span>
              <span className="text-cyan-400 text-[10px]">Top Holes</span>
            </div>
            <div className="space-y-1">
              {leaderboard.slice(0, 5).map((comp) => (
                <div
                  key={comp.id}
                  className={`flex items-center justify-between text-xs px-2 py-1 rounded-lg transition-colors ${
                    comp.isPlayer
                      ? 'bg-cyan-500/20 border border-cyan-500/40 font-bold text-cyan-200'
                      : 'text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate max-w-[110px]">
                    <span
                      className={`font-mono text-[11px] ${
                        comp.rank === 1
                          ? 'text-amber-400 font-bold'
                          : comp.rank === 2
                          ? 'text-slate-300'
                          : comp.rank === 3
                          ? 'text-amber-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {comp.rank}.
                    </span>
                    <span className="truncate">{comp.name}</span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    {comp.score}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Minimap Radar */}
          <div className="bg-slate-900/85 border border-slate-700/60 p-1.5 rounded-2xl shadow-xl backdrop-blur-md overflow-hidden">
            <canvas ref={radarCanvasRef} className="rounded-xl block" />
          </div>
        </div>
      </div>

      {/* Eat Feed / Alerts (Bottom Left) */}
      <div className="flex flex-col gap-1.5 max-w-xs pointer-events-none mb-2">
        {eatFeed.slice(-3).map((item) => (
          <div
            key={item.id}
            className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/60 text-xs font-semibold backdrop-blur-md animate-fade-in flex items-center gap-1.5 shadow-md"
            style={{ color: item.color }}
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
