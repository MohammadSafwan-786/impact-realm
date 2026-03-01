import { useRef, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FlightState, Controls, EmergencyType } from './types';

const GRAVITY = 9.81;
const LIFT_COEFFICIENT = 0.04;
const DRAG_COEFFICIENT = 0.002;
const THRUST_POWER = 40;
const PITCH_SPEED = 1.2;
const ROLL_SPEED = 1.8;
const YAW_SPEED = 0.6;
const STALL_SPEED = 15;
const MAX_SPEED = 120;

export function useFlightPhysics(emergency: EmergencyType) {
  const state = useRef<FlightState>({
    position: new THREE.Vector3(0, 200, 0),
    rotation: new THREE.Euler(0, 0, 0, 'YXZ'),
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

  const controls = useRef<Controls>({
    pitchUp: false,
    pitchDown: false,
    rollLeft: false,
    rollRight: false,
    yawLeft: false,
    yawRight: false,
    throttleUp: false,
    throttleDown: false,
  });

  const meshRef = useRef<THREE.Group>(null);

  const update = useCallback((delta: number) => {
    const s = state.current;
    const c = controls.current;
    const dt = Math.min(delta, 0.05);

    // Throttle
    if (c.throttleUp) s.throttle = Math.min(1, s.throttle + dt * 0.5);
    if (c.throttleDown) s.throttle = Math.max(0, s.throttle - dt * 0.5);

    // Emergency effects
    let thrustMultiplier = 1;
    let turbulenceForce = 0;
    if (emergency === 'engine_failure') thrustMultiplier = 0;
    if (emergency === 'fire') thrustMultiplier = 0.3;
    if (emergency === 'turbulence') turbulenceForce = 8;

    // Control inputs
    let pitchInput = 0, rollInput = 0, yawInput = 0;
    if (c.pitchUp) pitchInput -= 1;
    if (c.pitchDown) pitchInput += 1;
    if (c.rollLeft) rollInput -= 1;
    if (c.rollRight) rollInput += 1;
    if (c.yawLeft) yawInput -= 1;
    if (c.yawRight) yawInput += 1;

    // Apply rotation
    s.pitch += pitchInput * PITCH_SPEED * dt;
    s.roll += rollInput * ROLL_SPEED * dt;
    s.heading += yawInput * YAW_SPEED * dt;

    // Damping
    s.roll *= 0.98;
    s.pitch = THREE.MathUtils.clamp(s.pitch, -1.2, 1.2);

    // Build rotation
    s.rotation.set(s.pitch, s.heading, s.roll, 'YXZ');

    // Forward direction
    const forward = new THREE.Vector3(0, 0, -1);
    forward.applyEuler(s.rotation);

    // Thrust
    const thrust = THRUST_POWER * s.throttle * thrustMultiplier;

    // Speed
    const speed = s.velocity.length();
    s.speed = speed;

    // Lift (proportional to speed squared)
    const lift = LIFT_COEFFICIENT * speed * speed;
    const liftForce = Math.min(lift, GRAVITY * 2.5);

    // Drag
    const drag = DRAG_COEFFICIENT * speed * speed;

    // Apply forces
    const acceleration = new THREE.Vector3();
    acceleration.addScaledVector(forward, thrust);
    acceleration.y += liftForce - GRAVITY;
    
    if (speed > 0) {
      const dragDir = s.velocity.clone().normalize().multiplyScalar(-drag);
      acceleration.add(dragDir);
    }

    // Turbulence
    if (turbulenceForce > 0) {
      acceleration.x += (Math.random() - 0.5) * turbulenceForce;
      acceleration.y += (Math.random() - 0.5) * turbulenceForce * 0.5;
      acceleration.z += (Math.random() - 0.5) * turbulenceForce;
    }

    // Integrate
    s.velocity.addScaledVector(acceleration, dt);
    
    // Clamp speed
    if (s.velocity.length() > MAX_SPEED) {
      s.velocity.normalize().multiplyScalar(MAX_SPEED);
    }

    s.position.addScaledVector(s.velocity, dt);

    // Stall
    s.isStalling = speed < STALL_SPEED && s.altitude > 5;

    // Ground collision
    s.altitude = s.position.y;
    if (s.position.y <= 0.5) {
      s.position.y = 0.5;
      s.velocity.y = 0;
      
      const landingSpeed = speed;
      const verticalSpeed = Math.abs(s.velocity.y);
      
      if (landingSpeed > 40 || verticalSpeed > 15) {
        s.damage = Math.min(100, s.damage + landingSpeed);
        s.isLanded = true;
      } else {
        s.isLanded = true;
      }

      s.velocity.multiplyScalar(0.98);
    }

    // Update mesh
    if (meshRef.current) {
      meshRef.current.position.copy(s.position);
      meshRef.current.rotation.copy(s.rotation);
    }

    return s;
  }, [emergency]);

  return { state, controls, meshRef, update };
}
