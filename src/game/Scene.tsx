import { useRef, useCallback, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sky, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Terrain, Ocean, Runway } from './Terrain';
import { Airplane } from './Airplane';
import { CameraController } from './CameraController';
import { useFlightPhysics } from './useFlightPhysics';
import { useKeyboardControls } from './useKeyboardControls';
import { HUD } from './HUD';
import { StartScreen } from './StartScreen';
import { GameState, CameraMode, EmergencyType, FlightState } from './types';

function FlightScene({ gameState, setGameState, hudState, setHudState }: {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  hudState: FlightState;
  setHudState: React.Dispatch<React.SetStateAction<FlightState>>;
}) {
  const { state, controls, meshRef, update } = useFlightPhysics(gameState.emergency);

  useKeyboardControls(controls);

  // Camera toggle with C key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyC') {
        const modes: CameraMode[] = ['chase', 'cockpit', 'cinematic'];
        setGameState(prev => {
          const idx = modes.indexOf(prev.cameraMode);
          return { ...prev, cameraMode: modes[(idx + 1) % modes.length] };
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setGameState]);

  useFrame((_, delta) => {
    if (gameState.phase !== 'flying') return;
    
    const s = update(delta);
    
    // Update HUD state (throttled)
    setHudState({
      position: s.position.clone(),
      rotation: new THREE.Euler().copy(s.rotation),
      velocity: s.velocity.clone(),
      speed: s.speed,
      altitude: s.altitude,
      heading: s.heading,
      pitch: s.pitch,
      roll: s.roll,
      throttle: s.throttle,
      isStalling: s.isStalling,
      isLanded: s.isLanded,
      damage: s.damage,
    });

    if (s.isLanded) {
      setGameState(prev => ({ ...prev, phase: 'crashed' }));
    }
  });

  const sunPosition: [number, number, number] = [200, 100, -500];

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight
        position={sunPosition}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={1000}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />
      <hemisphereLight args={['#87ceeb', '#3a5f3a', 0.4]} />

      <Sky
        sunPosition={sunPosition}
        turbidity={8}
        rayleigh={2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />
      <Stars radius={300} depth={100} count={3000} factor={4} fade speed={0.5} />

      <fog attach="fog" args={['#a8c4e0', 100, 1500]} />

      <Terrain />
      <Ocean />
      <Runway />

      <Airplane
        groupRef={meshRef as React.RefObject<THREE.Group>}
        throttle={hudState.throttle}
        isStalling={hudState.isStalling}
        emergency={gameState.emergency}
      />

      <CameraController flightState={state} mode={gameState.cameraMode} />

      <EffectComposer>
        <Bloom intensity={0.3} luminanceThreshold={0.8} luminanceSmoothing={0.9} />
        <ChromaticAberration offset={new THREE.Vector2(0.0005, 0.0005)} radialModulation={false} modulationOffset={0} />
        <Vignette darkness={0.4} offset={0.3} />
      </EffectComposer>
    </>
  );
}

export function GameScene() {
  const [gameState, setGameState] = useState<GameState>({
    phase: 'menu',
    emergency: 'none',
    weather: 'clear',
    timeOfDay: 'day',
    cameraMode: 'chase',
    score: 0,
    passengerSafety: 100,
  });

  const [hudState, setHudState] = useState<FlightState>({
    position: new THREE.Vector3(0, 200, 0),
    rotation: new THREE.Euler(),
    velocity: new THREE.Vector3(0, 0, -60),
    speed: 60,
    altitude: 200,
    heading: 0,
    pitch: 0,
    roll: 0,
    throttle: 0.6,
    isStalling: false,
    isLanded: false,
    damage: 0,
  });

  const handleStart = useCallback(() => {
    setGameState(prev => ({ ...prev, phase: 'flying' }));
  }, []);

  const handleCameraChange = useCallback((mode: CameraMode) => {
    setGameState(prev => ({ ...prev, cameraMode: mode }));
  }, []);

  const handleTriggerEmergency = useCallback((type: EmergencyType) => {
    setGameState(prev => ({ ...prev, emergency: type }));
  }, []);

  const handleRestart = useCallback(() => {
    window.location.reload();
  }, []);

  return (
    <div className="fixed inset-0 bg-black">
      {gameState.phase === 'menu' && <StartScreen onStart={handleStart} />}

      <Canvas
        shadows
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
        camera={{ fov: 65, near: 0.1, far: 3000 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <FlightScene
          gameState={gameState}
          setGameState={setGameState}
          hudState={hudState}
          setHudState={setHudState}
        />
      </Canvas>

      {gameState.phase !== 'menu' && (
        <HUD
          flightState={hudState}
          gameState={gameState}
          onCameraChange={handleCameraChange}
          onTriggerEmergency={handleTriggerEmergency}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
