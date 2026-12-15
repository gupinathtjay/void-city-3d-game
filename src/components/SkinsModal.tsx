import React from 'react';
import { X, Sparkles, Check, Lock } from 'lucide-react';
import { AVAILABLE_SKINS } from '../game/constants';
import { HoleSkin } from '../types/game';

interface SkinsModalProps {
  currentSkinId: string;
  unlockedSkinIds: string[];
  onSelectSkin: (skinId: string) => void;
  onClose: () => void;
}

export const SkinsModal: React.FC<SkinsModalProps> = ({
  currentSkinId,
  unlockedSkinIds,
  onSelectSkin,
  onClose,
}) => {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none overflow-y-auto">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-150 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">HOLE COSMETICS</h2>
              <p className="text-xs text-slate-400">Customize your black hole event horizon & accretion disk</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Skins"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Skins Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-6">
          {AVAILABLE_SKINS.map((skin: HoleSkin) => {
            const isUnlocked = unlockedSkinIds.includes(skin.id);
            const isSelected = currentSkinId === skin.id;

            return (
              <div
                key={skin.id}
                onClick={() => {
                  if (isUnlocked) onSelectSkin(skin.id);
                }}
                className={`relative rounded-2xl p-4 border transition-all duration-200 flex items-center gap-4 ${
                  isSelected
                    ? 'bg-purple-950/40 border-purple-400 shadow-lg shadow-purple-500/15'
                    : isUnlocked
                    ? 'bg-slate-950/50 hover:bg-slate-800/60 border-slate-800 hover:border-slate-700 cursor-pointer'
                    : 'bg-slate-950/30 border-slate-800/50 opacity-60 cursor-not-allowed'
                }`}
              >
                {/* Visual Hole Swatch */}
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center shrink-0 relative shadow-inner"
                  style={{
                    backgroundColor: skin.innerColor,
                    border: `3px solid ${skin.rimColor}`,
                    boxShadow: `0 0 16px ${skin.glowColor}`,
                  }}
                >
                  <div
                    className="w-4 h-4 rounded-full animate-ping opacity-75"
                    style={{ backgroundColor: skin.particleColor }}
                  />
                  {!isUnlocked && (
                    <div className="absolute inset-0 bg-slate-950/70 rounded-full flex items-center justify-center">
                      <Lock className="w-4 h-4 text-slate-400" />
                    </div>
                  )}
                </div>

                {/* Skin Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <h3 className="text-sm font-bold text-white truncate">{skin.name}</h3>
                    {isSelected && (
                      <span className="p-1 rounded-full bg-purple-500 text-white shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-tight">
                    {skin.description}
                  </p>
                  {!isUnlocked && (
                    <span className="inline-block mt-1 text-[10px] text-amber-400 font-medium">
                      Unlock: {skin.unlockRequirement}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition shadow-lg shadow-purple-600/20 cursor-pointer"
          >
            Confirm & Equip
          </button>
        </div>
      </div>
    </div>
  );
};
