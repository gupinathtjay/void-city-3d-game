import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Home, Sparkles, Flame, Award } from 'lucide-react';
import { MatchResult } from '../types/game';

interface ResultsModalProps {
  result: MatchResult;
  bestScore: number;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const ResultsModal: React.FC<ResultsModalProps> = ({
  result,
  bestScore,
  onPlayAgain,
  onMainMenu,
}) => {
  const isVictory = result.rank === 1;
  const isNewHighScore = result.score >= bestScore && result.score > 0;

  useEffect(() => {
    if (isVictory) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00f0ff', '#a855f7', '#fbbf24', '#34d399'],
      });
    }
  }, [isVictory]);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header Banner */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mb-2">
            {isVictory ? (
              <Trophy className="w-10 h-10 text-amber-400 animate-bounce" />
            ) : (
              <Award className="w-10 h-10 text-cyan-400" />
            )}
          </div>
          <h2 className="text-3xl font-black text-white">
            {isVictory ? 'VICTORY!' : 'MATCH COMPLETE'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isVictory
              ? 'You swallowed the metropolis and dominated the void!'
              : 'The match has ended. Great effort!'}
          </p>
        </div>

        {/* Score & Rank Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-center">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Final Rank
            </span>
            <div
              className={`text-4xl font-black mt-1 ${
                result.rank === 1
                  ? 'text-amber-400'
                  : result.rank === 2
                  ? 'text-slate-200'
                  : result.rank === 3
                  ? 'text-amber-600'
                  : 'text-cyan-400'
              }`}
            >
              #{result.rank}
            </div>
            <span className="text-[11px] text-slate-500">
              of {result.totalCompetitors} holes
            </span>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-center relative overflow-hidden">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Total Score
            </span>
            <div className="text-3xl font-black text-white mt-1">
              {result.score.toLocaleString()}
            </div>
            {isNewHighScore && (
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[9px] font-bold uppercase tracking-wider border border-amber-500/30">
                New Best!
              </span>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-3 mb-6 space-y-2 text-xs">
          <div className="flex justify-between items-center text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Flame className="w-3.5 h-3.5 text-rose-400" /> Objects Consumed
            </span>
            <span className="font-bold font-mono text-white">
              {result.objectsEaten}
            </span>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Max Hole Radius
            </span>
            <span className="font-bold font-mono text-white">
              {result.maxRadius.toFixed(2)}m
            </span>
          </div>
        </div>

        {/* Competitor Standings Table */}
        <div className="mb-6">
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-2">
            Final Standings
          </div>
          <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
            {result.leaderboard.map((item, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl ${
                  item.isPlayer
                    ? 'bg-cyan-500/20 border border-cyan-500/30 font-bold text-cyan-200'
                    : 'bg-slate-950/40 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400 font-bold">
                    #{idx + 1}
                  </span>
                  <span>{item.name}</span>
                </div>
                <span className="font-mono text-slate-400">
                  {item.score.toLocaleString()} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={onPlayAgain}
            className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all cursor-pointer active:scale-98"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            onClick={onMainMenu}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer active:scale-98"
          >
            <Home className="w-4 h-4 text-slate-300" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
