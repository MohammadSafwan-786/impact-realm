import { FlightState, GameState, CameraMode, EmergencyType } from './types';

interface HUDProps {
  flightState: FlightState;
  gameState: GameState;
  onCameraChange: (mode: CameraMode) => void;
  onTriggerEmergency: (type: EmergencyType) => void;
  onRestart: () => void;
}

export function HUD({ flightState, gameState, onCameraChange, onTriggerEmergency, onRestart }: HUDProps) {
  const { speed, altitude, heading, throttle, isStalling, damage } = flightState;

  const headingDeg = ((heading * 180 / Math.PI) % 360 + 360) % 360;

  return (
    <div className="fixed inset-0 pointer-events-none z-10 select-none" style={{ fontFamily: "'Courier New', monospace" }}>
      {/* Top bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-6 pointer-events-auto">
        {(['chase', 'cockpit', 'cinematic'] as CameraMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => onCameraChange(mode)}
            className={`px-3 py-1 text-xs uppercase tracking-wider border transition-all ${
              gameState.cameraMode === mode
                ? 'bg-white/20 border-white/60 text-white'
                : 'bg-black/30 border-white/20 text-white/60 hover:bg-white/10'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Left panel - Flight data */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 space-y-2">
        <FlightGauge label="ALT" value={Math.round(altitude)} unit="m" />
        <FlightGauge label="SPD" value={Math.round(speed * 3.6)} unit="km/h" />
        <FlightGauge label="HDG" value={Math.round(headingDeg)} unit="°" />
        <FlightGauge label="THR" value={Math.round(throttle * 100)} unit="%" />
      </div>

      {/* Right panel - Status */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 space-y-2">
        <StatusIndicator label="DMG" value={Math.round(damage)} warning={damage > 30} critical={damage > 70} />
        {isStalling && (
          <div className="bg-red-600/80 text-white px-3 py-1 text-sm font-bold animate-pulse text-center">
            ⚠ STALL
          </div>
        )}
        {gameState.emergency !== 'none' && (
          <div className="bg-orange-600/80 text-white px-3 py-1 text-sm font-bold animate-pulse text-center uppercase">
            🔥 {gameState.emergency.replace('_', ' ')}
          </div>
        )}
      </div>

      {/* Bottom - Emergency triggers */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 pointer-events-auto">
        {gameState.emergency === 'none' ? (
          <>
            <EmergencyButton label="Engine Fail" onClick={() => onTriggerEmergency('engine_failure')} color="orange" />
            <EmergencyButton label="Fire" onClick={() => onTriggerEmergency('fire')} color="red" />
            <EmergencyButton label="Turbulence" onClick={() => onTriggerEmergency('turbulence')} color="yellow" />
          </>
        ) : (
          <button
            onClick={onRestart}
            className="px-4 py-2 bg-green-600/80 text-white text-sm border border-green-400/60 hover:bg-green-500/80 transition-all"
          >
            Restart Flight
          </button>
        )}
      </div>

      {/* Controls help */}
      <div className="absolute bottom-4 right-4 text-white/40 text-[10px] space-y-0.5">
        <div>W/S — Pitch</div>
        <div>A/D — Roll</div>
        <div>Q/E — Yaw</div>
        <div>Shift/Ctrl — Throttle</div>
        <div>C — Camera</div>
      </div>

      {/* Crosshair */}
      {gameState.cameraMode === 'cockpit' && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-6 h-6 border border-green-400/50 rounded-full" />
          <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-green-400/80 rounded-full -translate-x-1/2 -translate-y-1/2" />
        </div>
      )}

      {/* Results screen */}
      {gameState.phase === 'crashed' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 pointer-events-auto">
          <div className="bg-black/80 border border-white/20 p-8 text-center space-y-4 max-w-sm">
            <h2 className="text-2xl font-bold text-white">
              {damage > 70 ? '💥 CRASH LANDING' : damage > 30 ? '⚠️ ROUGH LANDING' : '✅ SAFE LANDING'}
            </h2>
            <div className="space-y-2 text-white/70">
              <div>Landing Speed: {Math.round(speed * 3.6)} km/h</div>
              <div>Damage: {Math.round(damage)}%</div>
              <div>Passenger Safety: {Math.max(0, 100 - Math.round(damage))}%</div>
            </div>
            <div className="text-4xl font-bold text-white">
              Score: {Math.max(0, Math.round((100 - damage) * 10))}
            </div>
            <button
              onClick={onRestart}
              className="px-6 py-2 bg-white/10 text-white border border-white/30 hover:bg-white/20 transition-all"
            >
              FLY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FlightGauge({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="bg-black/50 border border-white/10 px-3 py-1.5 min-w-[100px]">
      <div className="text-[10px] text-green-400/60 tracking-widest">{label}</div>
      <div className="text-lg font-bold text-green-400 leading-tight">
        {value}<span className="text-xs text-green-400/50 ml-1">{unit}</span>
      </div>
    </div>
  );
}

function StatusIndicator({ label, value, warning, critical }: { label: string; value: number; warning: boolean; critical: boolean }) {
  const color = critical ? 'text-red-400' : warning ? 'text-yellow-400' : 'text-green-400';
  return (
    <div className="bg-black/50 border border-white/10 px-3 py-1.5 min-w-[100px]">
      <div className="text-[10px] text-white/40 tracking-widest">{label}</div>
      <div className={`text-lg font-bold leading-tight ${color}`}>{value}%</div>
    </div>
  );
}

function EmergencyButton({ label, onClick, color }: { label: string; onClick: () => void; color: string }) {
  const colors: Record<string, string> = {
    red: 'bg-red-900/60 border-red-600/40 hover:bg-red-800/60 text-red-300',
    orange: 'bg-orange-900/60 border-orange-600/40 hover:bg-orange-800/60 text-orange-300',
    yellow: 'bg-yellow-900/60 border-yellow-600/40 hover:bg-yellow-800/60 text-yellow-300',
  };
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs border transition-all uppercase tracking-wider ${colors[color]}`}
    >
      {label}
    </button>
  );
}
