interface StartScreenProps {
  onStart: () => void;
}

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center select-none"
      style={{
        background: 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 40%, #0a1a2e 100%)',
      }}
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white/10"
            style={{
              width: `${1 + Math.random() * 3}px`,
              height: `${1 + Math.random() * 3}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `pulse ${2 + Math.random() * 4}s ease-in-out infinite alternate`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="relative text-center space-y-8 px-4">
        {/* Title */}
        <div className="space-y-2">
          <div className="text-xs tracking-[0.5em] text-white/30 uppercase">Flight Emergency</div>
          <h1
            className="text-6xl md:text-8xl font-black text-transparent bg-clip-text"
            style={{
              backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #ff6b35 50%, #ff2e2e 100%)',
            }}
          >
            PREPARE
          </h1>
          <h2
            className="text-4xl md:text-6xl font-black text-transparent bg-clip-text"
            style={{
              backgroundImage: 'linear-gradient(135deg, #ff6b35 0%, #ff2e2e 50%, #cc0000 100%)',
            }}
          >
            FOR IMPACT
          </h2>
        </div>

        {/* Subtitle */}
        <p className="text-white/40 text-sm max-w-md mx-auto leading-relaxed">
          Take control of an aircraft in crisis. Navigate emergency scenarios, 
          manage failing systems, and land your passengers safely.
        </p>

        {/* Start button */}
        <button
          onClick={onStart}
          className="group relative px-12 py-4 text-white font-bold text-lg uppercase tracking-widest transition-all duration-300 hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, rgba(255,107,53,0.2), rgba(255,46,46,0.2))',
            border: '1px solid rgba(255,107,53,0.4)',
          }}
        >
          <span className="relative z-10">BEGIN FLIGHT</span>
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: 'linear-gradient(135deg, rgba(255,107,53,0.4), rgba(255,46,46,0.4))',
            }}
          />
        </button>

        {/* Controls hint */}
        <div className="text-white/20 text-xs space-y-1">
          <div>WASD — Pitch & Roll | QE — Yaw | Shift/Ctrl — Throttle | C — Camera</div>
        </div>
      </div>
    </div>
  );
}
