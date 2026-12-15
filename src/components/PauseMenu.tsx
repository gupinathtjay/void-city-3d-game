import React from 'react';
import { Play, RotateCcw, Settings, Home, Keyboard } from 'lucide-react';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onQuitToMenu: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onRestart,
  onOpenSettings,
  onQuitToMenu,
}) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="text-center mb-6">
          <span className="text-[11px] font-mono tracking-widest uppercase text-cyan-400 font-bold">
            Simulation Paused
          </span>
          <h2 className="text-3xl font-black text-white mt-1">PAUSE</h2>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 mb-6">
          <button
            onClick={onResume}
            className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all cursor-pointer active:scale-98"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Resume Game</span>
          </button>

          <button
            onClick={onRestart}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer active:scale-98"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>Restart Match</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer active:scale-98"
          >
            <Settings className="w-4 h-4 text-slate-300" />
            <span>Settings</span>
          </button>

          <button
            onClick={onQuitToMenu}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800/60 hover:bg-rose-950/40 hover:border-rose-700/50 border border-slate-700 text-slate-300 hover:text-rose-200 font-semibold flex items-center justify-center gap-2 transition cursor-pointer active:scale-98"
          >
            <Home className="w-4 h-4 text-rose-400" />
            <span>Exit to Main Menu</span>
          </button>
        </div>

        {/* Quick controls reminder */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl text-[11px] text-slate-400 flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono text-[10px]">ESC</kbd> to toggle pause anytime.</span>
        </div>
      </div>
    </div>
  );
};
