import React, { useRef, useState, useCallback, useEffect } from 'react';

interface VirtualJoystickProps {
  onMove: (vx: number, vz: number) => void;
  enabled: boolean;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove, enabled }) => {
  const [active, setActive] = useState(false);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const baseRef = useRef<HTMLDivElement | null>(null);
  const touchIdRef = useRef<number | null>(null);

  const maxRadius = 45;

  const handleStart = (clientX: number, clientY: number, identifier?: number) => {
    if (!baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const clampedDist = Math.min(dist, maxRadius);

    const kx = Math.cos(angle) * clampedDist;
    const ky = Math.sin(angle) * clampedDist;

    setKnobPos({ x: kx, y: ky });
    setActive(true);
    if (identifier !== undefined) touchIdRef.current = identifier;

    onMove(kx / maxRadius, ky / maxRadius);
  };

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!active || !baseRef.current) return;
      const rect = baseRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const clampedDist = Math.min(dist, maxRadius);

      const kx = Math.cos(angle) * clampedDist;
      const ky = Math.sin(angle) * clampedDist;

      setKnobPos({ x: kx, y: ky });
      onMove(kx / maxRadius, ky / maxRadius);
    },
    [active, onMove]
  );

  const handleEnd = useCallback(() => {
    setActive(false);
    setKnobPos({ x: 0, y: 0 });
    touchIdRef.current = null;
    onMove(0, 0);
  }, [onMove]);

  useEffect(() => {
    if (!active) return;

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if ('touches' in e) {
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === touchIdRef.current) {
            handleMove(e.touches[i].clientX, e.touches[i].clientY);
            break;
          }
        }
      } else {
        handleMove(e.clientX, e.clientY);
      }
    };

    const onPointerUp = () => {
      handleEnd();
    };

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchmove', onPointerMove);
    window.addEventListener('touchend', onPointerUp);

    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
    };
  }, [active, handleMove, handleEnd]);

  if (!enabled) return null;

  return (
    <div className="absolute bottom-6 left-6 z-20 pointer-events-auto select-none">
      <div
        ref={baseRef}
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          const t = e.touches[0];
          handleStart(t.clientX, t.clientY, t.identifier);
        }}
        className="w-28 h-28 rounded-full bg-slate-900/60 border-2 border-cyan-500/40 backdrop-blur-md flex items-center justify-center relative shadow-2xl cursor-grab active:cursor-grabbing"
      >
        {/* Inner Crosshair / Ring */}
        <div className="w-14 h-14 rounded-full border border-slate-600/40 pointer-events-none" />

        {/* Floating Knob */}
        <div
          className={`w-12 h-12 rounded-full shadow-lg transition-transform pointer-events-none flex items-center justify-center ${
            active ? 'bg-cyan-400 border-2 border-white' : 'bg-cyan-500/80'
          }`}
          style={{
            transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          }}
        >
          <div className="w-4 h-4 rounded-full bg-slate-900/30" />
        </div>
      </div>
      <div className="text-[10px] text-center text-slate-400 uppercase tracking-widest mt-1 font-semibold">
        Steer
      </div>
    </div>
  );
};
