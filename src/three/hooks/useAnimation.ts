import { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export interface PulseAnimationOptions {
  speed?: number;
  minScale?: number;
  maxScale?: number;
  minOpacity?: number;
  maxOpacity?: number;
  autoStart?: boolean;
}

export interface PulseAnimationResult {
  scale: React.MutableRefObject<number>;
  opacity: React.MutableRefObject<number>;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

export function usePulseAnimation(
  target: React.MutableRefObject<THREE.Object3D | null>,
  options: PulseAnimationOptions = {}
): PulseAnimationResult {
  const {
    speed = 2.0,
    minScale = 0.9,
    maxScale = 1.1,
    minOpacity = 0.5,
    maxOpacity = 1.0,
    autoStart = true,
  } = options;

  const isRunning = useRef(autoStart);
  const scale = useRef(1.0);
  const opacity = useRef(1.0);
  const timeRef = useRef(0);

  const start = useCallback(() => {
    isRunning.current = true;
  }, []);

  const stop = useCallback(() => {
    isRunning.current = false;
  }, []);

  const reset = useCallback(() => {
    timeRef.current = 0;
    scale.current = 1.0;
    opacity.current = 1.0;
    if (target.current) {
      target.current.scale.setScalar(1.0);
      const material = (target.current as THREE.Mesh).material as THREE.Material | THREE.Material[];
      if (Array.isArray(material)) {
        material.forEach((m) => {
          if ('opacity' in m) {
            (m as THREE.Material & { opacity: number }).opacity = 1.0;
          }
        });
      } else if (material && 'opacity' in material) {
        (material as THREE.Material & { opacity: number }).opacity = 1.0;
      }
    }
  }, [target]);

  useFrame((_, delta) => {
    if (!isRunning.current || !target.current) return;

    timeRef.current += delta * speed;
    const pulse = Math.sin(timeRef.current) * 0.5 + 0.5;

    scale.current = minScale + (maxScale - minScale) * pulse;
    opacity.current = minOpacity + (maxOpacity - minOpacity) * pulse;

    target.current.scale.setScalar(scale.current);

    const material = (target.current as THREE.Mesh).material as THREE.Material | THREE.Material[];
    if (Array.isArray(material)) {
      material.forEach((m) => {
        if ('opacity' in m) {
          (m as THREE.Material & { opacity: number }).opacity = opacity.current;
        }
      });
    } else if (material && 'opacity' in material) {
      (material as THREE.Material & { opacity: number }).opacity = opacity.current;
    }
  });

  return { scale, opacity, start, stop, reset };
}

export interface FloatAnimationOptions {
  speed?: number;
  amplitude?: number;
  rotationSpeed?: number;
  autoStart?: boolean;
  offset?: number;
}

export interface FloatAnimationResult {
  position: React.MutableRefObject<THREE.Vector3>;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

export function useFloatAnimation(
  target: React.MutableRefObject<THREE.Object3D | null>,
  options: FloatAnimationOptions = {}
): FloatAnimationResult {
  const {
    speed = 1.0,
    amplitude = 0.5,
    rotationSpeed = 0.5,
    autoStart = true,
    offset = 0,
  } = options;

  const isRunning = useRef(autoStart);
  const position = useRef(new THREE.Vector3());
  const timeRef = useRef(offset);
  const initialPosition = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  useEffect(() => {
    if (target.current && !initialized.current) {
      initialPosition.current.copy(target.current.position);
      position.current.copy(target.current.position);
      initialized.current = true;
    }
  }, [target]);

  const start = useCallback(() => {
    isRunning.current = true;
  }, []);

  const stop = useCallback(() => {
    isRunning.current = false;
  }, []);

  const reset = useCallback(() => {
    timeRef.current = offset;
    if (target.current) {
      target.current.position.copy(initialPosition.current);
      target.current.rotation.set(0, 0, 0);
      position.current.copy(initialPosition.current);
    }
  }, [target, offset]);

  useFrame((_, delta) => {
    if (!isRunning.current || !target.current) return;

    timeRef.current += delta * speed;

    const floatY = Math.sin(timeRef.current) * amplitude;
    const floatX = Math.cos(timeRef.current * 0.5) * amplitude * 0.3;

    position.current.set(
      initialPosition.current.x + floatX,
      initialPosition.current.y + floatY,
      initialPosition.current.z
    );

    target.current.position.copy(position.current);
    target.current.rotation.y += delta * rotationSpeed;
  });

  return { position, start, stop, reset };
}

export interface SmoothMoveOptions {
  duration?: number;
  easing?: (t: number) => number;
  autoStart?: boolean;
}

export interface SmoothMoveResult {
  progress: React.MutableRefObject<number>;
  start: (from?: THREE.Vector3, to?: THREE.Vector3) => void;
  stop: () => void;
  reset: () => void;
  setTarget: (to: THREE.Vector3) => void;
}

export function useSmoothMove(
  target: React.MutableRefObject<THREE.Object3D | null>,
  options: SmoothMoveOptions = {}
): SmoothMoveResult {
  const {
    duration = 1.0,
    easing = (t: number) => t * (2 - t),
    autoStart = false,
  } = options;

  const isRunning = useRef(autoStart);
  const progress = useRef(0);
  const timeRef = useRef(0);
  const fromPosition = useRef(new THREE.Vector3());
  const toPosition = useRef(new THREE.Vector3());
  const currentTarget = useRef(new THREE.Vector3());
  const hasTarget = useRef(false);

  const start = useCallback(
    (from?: THREE.Vector3, to?: THREE.Vector3) => {
      if (target.current) {
        if (from) {
          fromPosition.current.copy(from);
        } else {
          fromPosition.current.copy(target.current.position);
        }
        if (to) {
          toPosition.current.copy(to);
          currentTarget.current.copy(to);
          hasTarget.current = true;
        }
        timeRef.current = 0;
        progress.current = 0;
        isRunning.current = true;
      }
    },
    [target]
  );

  const stop = useCallback(() => {
    isRunning.current = false;
  }, []);

  const reset = useCallback(() => {
    timeRef.current = 0;
    progress.current = 0;
    if (target.current) {
      target.current.position.copy(fromPosition.current);
    }
  }, [target]);

  const setTarget = useCallback(
    (to: THREE.Vector3) => {
      if (target.current) {
        fromPosition.current.copy(target.current.position);
        toPosition.current.copy(to);
        currentTarget.current.copy(to);
        timeRef.current = 0;
        progress.current = 0;
        hasTarget.current = true;
        isRunning.current = true;
      }
    },
    [target]
  );

  useFrame((_, delta) => {
    if (!isRunning.current || !target.current || !hasTarget.current) return;

    timeRef.current += delta;
    progress.current = Math.min(timeRef.current / duration, 1.0);

    const easedProgress = easing(progress.current);

    target.current.position.lerpVectors(
      fromPosition.current,
      toPosition.current,
      easedProgress
    );

    if (progress.current >= 1.0) {
      isRunning.current = false;
    }
  });

  return { progress, start, stop, reset, setTarget };
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function easeOutElastic(t: number): number {
  const c4 = (2 * Math.PI) / 3;
  return t === 0
    ? 0
    : t === 1
    ? 1
    : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

export function easeOutBounce(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) {
    return n1 * t * t;
  } else if (t < 2 / d1) {
    return n1 * (t -= 1.5 / d1) * t + 0.75;
  } else if (t < 2.5 / d1) {
    return n1 * (t -= 2.25 / d1) * t + 0.9375;
  } else {
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }
}
