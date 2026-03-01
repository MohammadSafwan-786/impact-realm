import { useEffect } from 'react';
import { Controls } from './types';

const KEY_MAP: Record<string, keyof Controls> = {
  'KeyW': 'pitchDown',
  'KeyS': 'pitchUp',
  'KeyA': 'rollLeft',
  'KeyD': 'rollRight',
  'KeyQ': 'yawLeft',
  'KeyE': 'yawRight',
  'ArrowUp': 'pitchDown',
  'ArrowDown': 'pitchUp',
  'ArrowLeft': 'rollLeft',
  'ArrowRight': 'rollRight',
  'ShiftLeft': 'throttleUp',
  'ShiftRight': 'throttleUp',
  'ControlLeft': 'throttleDown',
  'ControlRight': 'throttleDown',
  'Space': 'throttleUp',
};

export function useKeyboardControls(controls: React.MutableRefObject<Controls>) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = KEY_MAP[e.code];
      if (action) {
        controls.current[action] = true;
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const action = KEY_MAP[e.code];
      if (action) {
        controls.current[action] = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [controls]);
}
