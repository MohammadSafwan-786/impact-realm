import * as THREE from 'three';

export interface FlightState {
  position: THREE.Vector3;
  rotation: THREE.Euler;
  velocity: THREE.Vector3;
  speed: number;
  altitude: number;
  heading: number;
  pitch: number;
  roll: number;
  throttle: number;
  isStalling: boolean;
  isLanded: boolean;
  damage: number;
}

export interface Controls {
  pitchUp: boolean;
  pitchDown: boolean;
  rollLeft: boolean;
  rollRight: boolean;
  yawLeft: boolean;
  yawRight: boolean;
  throttleUp: boolean;
  throttleDown: boolean;
}

export type CameraMode = 'chase' | 'cockpit' | 'cinematic';

export type EmergencyType = 'none' | 'engine_failure' | 'fire' | 'turbulence';

export type WeatherType = 'clear' | 'rain' | 'storm';

export type TimeOfDay = 'day' | 'sunset' | 'night';

export interface GameState {
  phase: 'menu' | 'flying' | 'landing' | 'crashed' | 'results';
  emergency: EmergencyType;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  score: number;
  passengerSafety: number;
}
