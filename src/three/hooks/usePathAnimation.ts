import { useRef, useEffect, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export interface PathFlowOptions {
  speed?: number;
  arrowCount?: number;
  arrowLength?: number;
  gap?: number;
  autoStart?: boolean;
}

export interface PathFlowResult {
  progress: React.MutableRefObject<number>;
  start: () => void;
  stop: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
}

export function usePathFlow(
  material: React.MutableRefObject<THREE.ShaderMaterial | null>,
  options: PathFlowOptions = {}
): PathFlowResult {
  const {
    speed = 1.0,
    arrowCount = 5,
    arrowLength = 0.6,
    gap = 0.4,
    autoStart = true,
  } = options;

  const isRunning = useRef(autoStart);
  const progress = useRef(0);
  const timeRef = useRef(0);
  const speedRef = useRef(speed);

  useEffect(() => {
    if (material.current) {
      const uniforms = material.current.uniforms;
      if (uniforms.uArrowCount) uniforms.uArrowCount.value = arrowCount;
      if (uniforms.uArrowLength) uniforms.uArrowLength.value = arrowLength;
      if (uniforms.uGap) uniforms.uGap.value = gap;
      if (uniforms.uSpeed) uniforms.uSpeed.value = speed;
    }
  }, [material, arrowCount, arrowLength, gap, speed]);

  const start = useCallback(() => {
    isRunning.current = true;
  }, []);

  const stop = useCallback(() => {
    isRunning.current = false;
  }, []);

  const reset = useCallback(() => {
    timeRef.current = 0;
    progress.current = 0;
    if (material.current?.uniforms.uTime) {
      material.current.uniforms.uTime.value = 0;
    }
  }, [material]);

  const setSpeed = useCallback((newSpeed: number) => {
    speedRef.current = newSpeed;
    if (material.current?.uniforms.uSpeed) {
      material.current.uniforms.uSpeed.value = newSpeed;
    }
  }, [material]);

  useFrame((_, delta) => {
    if (!isRunning.current || !material.current) return;

    timeRef.current += delta * speedRef.current;
    progress.current = timeRef.current % 1;

    if (material.current.uniforms.uTime) {
      material.current.uniforms.uTime.value = timeRef.current;
    }
  });

  return { progress, start, stop, reset, setSpeed };
}

export interface ObjectOnPathOptions {
  speed?: number;
  loop?: boolean;
  autoStart?: boolean;
  alignToPath?: boolean;
  lookAhead?: number;
  offset?: number;
}

export interface ObjectOnPathResult {
  progress: React.MutableRefObject<number>;
  position: React.MutableRefObject<THREE.Vector3>;
  tangent: React.MutableRefObject<THREE.Vector3>;
  start: () => void;
  stop: () => void;
  reset: () => void;
  setProgress: (t: number) => void;
  setSpeed: (speed: number) => void;
}

export function useObjectOnPath(
  target: React.MutableRefObject<THREE.Object3D | null>,
  path: THREE.Curve<THREE.Vector3>,
  options: ObjectOnPathOptions = {}
): ObjectOnPathResult {
  const {
    speed = 0.5,
    loop = true,
    autoStart = true,
    alignToPath = true,
    lookAhead = 0.01,
    offset = 0,
  } = options;

  const isRunning = useRef(autoStart);
  const progress = useRef(offset);
  const position = useRef(new THREE.Vector3());
  const tangent = useRef(new THREE.Vector3());
  const speedRef = useRef(speed);
  const pathLength = useRef(0);

  const tempPosition = useMemo(() => new THREE.Vector3(), []);
  const tempTangent = useMemo(() => new THREE.Vector3(), []);
  const tempLookAt = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    pathLength.current = path.getLength();
  }, [path]);

  useEffect(() => {
    if (target.current && !isRunning.current) {
      updatePosition(progress.current);
    }
  }, [path, target]);

  const updatePosition = useCallback(
    (t: number) => {
      if (!target.current) return;

      const clampedT = loop ? t % 1 : Math.max(0, Math.min(1, t));

      path.getPointAt(clampedT, tempPosition);
      path.getTangentAt(clampedT, tempTangent);

      position.current.copy(tempPosition);
      tangent.current.copy(tempTangent);

      target.current.position.copy(tempPosition);

      if (alignToPath) {
        const lookAheadT = Math.min(clampedT + lookAhead, 0.999);
        path.getPointAt(lookAheadT, tempLookAt);
        target.current.lookAt(tempLookAt);
      }
    },
    [path, target, alignToPath, lookAhead, loop, tempPosition, tempTangent, tempLookAt]
  );

  const start = useCallback(() => {
    isRunning.current = true;
  }, []);

  const stop = useCallback(() => {
    isRunning.current = false;
  }, []);

  const reset = useCallback(() => {
    progress.current = offset;
    updatePosition(progress.current);
  }, [offset, updatePosition]);

  const setProgress = useCallback(
    (t: number) => {
      progress.current = t;
      updatePosition(t);
    },
    [updatePosition]
  );

  const setSpeed = useCallback((newSpeed: number) => {
    speedRef.current = newSpeed;
  }, []);

  useFrame((_, delta) => {
    if (!isRunning.current || pathLength.current === 0) return;

    const deltaProgress = (delta * speedRef.current) / pathLength.current;
    progress.current += deltaProgress;

    if (!loop && progress.current >= 1) {
      progress.current = 1;
      isRunning.current = false;
    }

    updatePosition(progress.current);
  });

  return { progress, position, tangent, start, stop, reset, setProgress, setSpeed };
}

export interface MultiObjectOnPathOptions extends ObjectOnPathOptions {
  objectCount?: number;
  spacing?: number;
}

export interface MultiObjectOnPathResult {
  progresses: React.MutableRefObject<number[]>;
  positions: React.MutableRefObject<THREE.Vector3[]>;
  tangents: React.MutableRefObject<THREE.Vector3[]>;
  start: () => void;
  stop: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
}

export function useMultiObjectOnPath(
  targets: React.MutableRefObject<THREE.Object3D[]>,
  path: THREE.Curve<THREE.Vector3>,
  options: MultiObjectOnPathOptions = {}
): MultiObjectOnPathResult {
  const {
    speed = 0.5,
    loop = true,
    autoStart = true,
    alignToPath = true,
    lookAhead = 0.01,
    objectCount = 5,
    spacing = 0.2,
  } = options;

  const isRunning = useRef(autoStart);
  const progresses = useRef<number[]>([]);
  const positions = useRef<THREE.Vector3[]>([]);
  const tangents = useRef<THREE.Vector3[]>([]);
  const speedRef = useRef(speed);
  const pathLength = useRef(0);

  const tempPosition = useMemo(() => new THREE.Vector3(), []);
  const tempTangent = useMemo(() => new THREE.Vector3(), []);
  const tempLookAt = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    pathLength.current = path.getLength();
    progresses.current = Array.from({ length: objectCount }, (_, i) => (i * spacing) % 1);
    positions.current = Array.from({ length: objectCount }, () => new THREE.Vector3());
    tangents.current = Array.from({ length: objectCount }, () => new THREE.Vector3());
  }, [path, objectCount, spacing]);

  const updateObjectPosition = useCallback(
    (index: number, t: number) => {
      const objects = targets.current;
      if (!objects[index]) return;

      const clampedT = loop ? t % 1 : Math.max(0, Math.min(1, t));

      path.getPointAt(clampedT, tempPosition);
      path.getTangentAt(clampedT, tempTangent);

      positions.current[index].copy(tempPosition);
      tangents.current[index].copy(tempTangent);

      objects[index].position.copy(tempPosition);

      if (alignToPath) {
        const lookAheadT = Math.min(clampedT + lookAhead, 0.999);
        path.getPointAt(lookAheadT, tempLookAt);
        objects[index].lookAt(tempLookAt);
      }
    },
    [path, targets, alignToPath, lookAhead, loop, tempPosition, tempTangent, tempLookAt]
  );

  const start = useCallback(() => {
    isRunning.current = true;
  }, []);

  const stop = useCallback(() => {
    isRunning.current = false;
  }, []);

  const reset = useCallback(() => {
    progresses.current = Array.from({ length: objectCount }, (_, i) => (i * spacing) % 1);
    progresses.current.forEach((t, i) => updateObjectPosition(i, t));
  }, [objectCount, spacing, updateObjectPosition]);

  const setSpeed = useCallback((newSpeed: number) => {
    speedRef.current = newSpeed;
  }, []);

  useFrame((_, delta) => {
    if (!isRunning.current || pathLength.current === 0) return;

    const deltaProgress = (delta * speedRef.current) / pathLength.current;

    progresses.current.forEach((t, i) => {
      let newT = t + deltaProgress;
      if (!loop && newT >= 1) {
        newT = 1;
      }
      progresses.current[i] = newT;
      updateObjectPosition(i, newT);
    });

    if (!loop && progresses.current.every((t) => t >= 1)) {
      isRunning.current = false;
    }
  });

  return { progresses, positions, tangents, start, stop, reset, setSpeed };
}
