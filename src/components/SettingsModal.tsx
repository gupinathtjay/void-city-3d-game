import React from 'react';
import { X, Volume2, Monitor, Gamepad2, Activity } from 'lucide-react';
import { GameSettings, GraphicsQuality } from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onClose,
}) => {
  const update = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none overflow-y-auto">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-6 md:p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-150 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">GAME SETTINGS</h2>
              <p className="text-xs text-slate-400">Optimize for low-spec PCs, audio, and controls</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Settings"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Graphics Section */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-1.5">
              <Monitor className="w-4 h-4" /> Graphics & Performance
            </div>

            <div className="space-y-3">
              {/* Quality Preset */}
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">
                  Graphics Quality Preset
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                    <button
                      key={q}
                      onClick={() => update('graphicsQuality', q)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition border cursor-pointer ${
                        settings.graphicsQuality === q
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                          : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {q} {q === 'low' ? '(iGPU/30FPS)' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Render Scale */}
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Render Resolution Scale</span>
                  <span className="font-mono text-cyan-400 font-bold">{settings.renderScale}x</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[0.75, 1.0, 1.25].map((scale) => (
                    <button
                      key={scale}
                      onClick={() => update('renderScale', scale)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold transition border cursor-pointer ${
                        settings.renderScale === scale
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {scale === 0.75 ? '0.75x (Low-Spec)' : scale === 1.0 ? '1.0x (Standard)' : '1.25x (Crisp)'}
                    </button>
                  ))}
                </div>
              </div>

              {/* FPS Limiter */}
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">
                  Framerate Target
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[30, 60, 0].map((fps) => (
                    <button
                      key={fps}
                      onClick={() => update('fpsLimit', fps as 30 | 60 | 0)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-bold transition border cursor-pointer ${
                        settings.fpsLimit === fps
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {fps === 0 ? 'Uncapped' : `${fps} FPS`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Audio Section */}
          <div className="pt-2 border-t border-slate-800">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" /> Procedural Audio Engine
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Master Volume</span>
                  <span className="font-mono text-cyan-400">{Math.round(settings.masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.masterVolume}
                  onChange={(e) => update('masterVolume', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>SFX (Consumption & Level Up)</span>
                  <span className="font-mono text-cyan-400">{Math.round(settings.sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.sfxVolume}
                  onChange={(e) => update('sfxVolume', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Gravity Vortex Hum</span>
                  <span className="font-mono text-cyan-400">{Math.round(settings.musicVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.musicVolume}
                  onChange={(e) => update('musicVolume', parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Controls & UI Section */}
          <div className="pt-2 border-t border-slate-800">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4" /> Controls & Diagnostics
            </div>

            <div className="space-y-3">
              {/* Mouse Steering Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div>
                  <div className="text-xs font-bold text-slate-200">Mouse Steering</div>
                  <div className="text-[11px] text-slate-400">Glide black hole toward cursor location</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.mouseSteering}
                  onChange={(e) => update('mouseSteering', e.target.checked)}
                  className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                />
              </div>

              {/* Virtual Joystick Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div>
                  <div className="text-xs font-bold text-slate-200">On-Screen Touch Joystick</div>
                  <div className="text-[11px] text-slate-400">Enable analog stick for touch/mobile devices</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.touchControls}
                  onChange={(e) => update('touchControls', e.target.checked)}
                  className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                />
              </div>

              {/* Show FPS overlay */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold text-slate-200">Performance Diagnostics</div>
                    <div className="text-[11px] text-slate-400">Display live FPS, draw calls & active objects in HUD</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showFps}
                  onChange={(e) => update('showFps', e.target.checked)}
                  className="w-4 h-4 accent-cyan-400 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Done */}
        <div className="mt-6 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            Save & Return
          </button>
        </div>
      </div>
    </div>
  );
};
