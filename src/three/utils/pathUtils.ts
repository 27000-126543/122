import * as THREE from 'three';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';

export interface CreatePathFromPointsOptions {
  closed?: boolean;
  curveType?: 'centripetal' | 'chordal' | 'catmullrom';
  tension?: number;
}

export function createPathFromPoints(
  points: Vector3[],
  options: CreatePathFromPointsOptions = {}
): CatmullRomCurve3 {
  const { closed = false, curveType = 'catmullrom', tension = 0.5 } = options;

  return new CatmullRomCurve3(points, closed, curveType, tension);
}

export interface ArrowPosition {
  position: Vector3;
  tangent: Vector3;
  rotation: THREE.Euler;
}

export interface GetArrowPositionsOptions {
  arrowCount?: number;
  spacing?: number;
  offset?: number;
  up?: Vector3;
}

export function getArrowPositions(
  path: THREE.Curve<Vector3>,
  options: GetArrowPositionsOptions = {}
): ArrowPosition[] {
  const { arrowCount = 10, spacing, offset = 0, up = new Vector3(0, 1, 0) } = options;

  const positions: ArrowPosition[] = [];
  const length = path.getLength();
  const actualSpacing = spacing ?? length / arrowCount;
  const count = spacing ? Math.floor(length / actualSpacing) : arrowCount;

  const tempPosition = new Vector3();
  const tempTangent = new Vector3();
  const tempQuaternion = new THREE.Quaternion();
  const tempMatrix = new THREE.Matrix4();
  const tempEuler = new THREE.Euler();

  for (let i = 0; i < count; i++) {
    const t = ((i * actualSpacing) / length + offset) % 1;

    path.getPointAt(t, tempPosition);
    path.getTangentAt(t, tempTangent);
    tempTangent.normalize();

    tempMatrix.lookAt(new Vector3(), tempTangent, up);
    tempQuaternion.setFromRotationMatrix(tempMatrix);
    tempEuler.setFromQuaternion(tempQuaternion);

    positions.push({
      position: tempPosition.clone(),
      tangent: tempTangent.clone(),
      rotation: tempEuler.clone(),
    });
  }

  return positions;
}

export interface CreatePathGeometryOptions {
  tubularSegments?: number;
  radius?: number;
  radialSegments?: number;
  closed?: boolean;
}

export function createPathGeometry(
  path: THREE.Curve<Vector3>,
  options: CreatePathGeometryOptions = {}
): TubeGeometry {
  const { tubularSegments = 64, radius = 0.1, radialSegments = 8, closed = false } = options;

  return new TubeGeometry(path, tubularSegments, radius, radialSegments, closed);
}

export interface CreatePathArrowOptions {
  arrowLength?: number;
  arrowWidth?: number;
  arrowHeight?: number;
}

export function createPathArrow(options: CreatePathArrowOptions = {}): THREE.ConeGeometry {
  const { arrowLength = 0.5, arrowWidth = 0.2, arrowHeight = 0.1 } = options;

  const geometry = new THREE.ConeGeometry(arrowWidth, arrowLength, 4);
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, 0, arrowLength / 2);

  return geometry;
}

export function createPathLine(
  points: Vector3[],
  color: THREE.ColorRepresentation = 0x00ffff,
  linewidth: number = 2
): THREE.Line {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color, linewidth });
  return new THREE.Line(geometry, material);
}

export function createDashedPathLine(
  points: Vector3[],
  color: THREE.ColorRepresentation = 0x00ffff,
  dashSize: number = 0.5,
  gapSize: number = 0.2,
  linewidth: number = 2
): THREE.Line {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineDashedMaterial({
    color,
    dashSize,
    gapSize,
    linewidth,
  });
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  return line;
}

export interface PathInfo {
  length: number;
  points: Vector3[];
  tangents: Vector3[];
}

export function getPathInfo(
  path: THREE.Curve<Vector3>,
  segments: number = 100
): PathInfo {
  const points = path.getPoints(segments);
  const tangents: Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    tangents.push(path.getTangentAt(t).clone());
  }

  return {
    length: path.getLength(),
    points,
    tangents,
  };
}

export function createLoftPath(
  start: Vector3,
  end: Vector3,
  height: number = 5,
  segments: number = 20
): CatmullRomCurve3 {
  const midPoint = new Vector3().addVectors(start, end).multiplyScalar(0.5);
  midPoint.y += height;

  const points: Vector3[] = [start.clone()];

  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const point = new Vector3().lerpVectors(start, end, t);
    const arcHeight = Math.sin(t * Math.PI) * height;
    point.y += arcHeight;
    points.push(point);
  }

  points.push(end.clone());

  return new CatmullRomCurve3(points, false, 'catmullrom', 0.5);
}

export function createCirclePath(
  center: Vector3,
  radius: number,
  segments: number = 64,
  startAngle: number = 0,
  endAngle: number = Math.PI * 2
): CatmullRomCurve3 {
  const points: Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = startAngle + (endAngle - startAngle) * (i / segments);
    const x = center.x + Math.cos(angle) * radius;
    const z = center.z + Math.sin(angle) * radius;
    points.push(new Vector3(x, center.y, z));
  }

  return new CatmullRomCurve3(points, endAngle - startAngle >= Math.PI * 2, 'catmullrom', 0.5);
}

export function createSmoothPath(
  points: Vector3[],
  smoothness: number = 2,
  closed: boolean = false
): CatmullRomCurve3 {
  if (points.length < 2) {
    return new CatmullRomCurve3(points, closed, 'catmullrom', 0.5);
  }

  const smoothedPoints: Vector3[] = [];

  if (closed) {
    const n = points.length;
    for (let i = 0; i < n; i++) {
      const prev = points[(i - 1 + n) % n];
      const curr = points[i];
      const next = points[(i + 1) % n];

      for (let j = 0; j < smoothness; j++) {
        const t = j / smoothness;
        const point = new Vector3()
          .addScaledVector(prev, t * 0.25)
          .addScaledVector(curr, 1 - t * 0.5)
          .addScaledVector(next, t * 0.25);
        smoothedPoints.push(point);
      }
    }
  } else {
    smoothedPoints.push(points[0].clone());

    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];

      for (let j = 1; j < smoothness; j++) {
        const t = j / smoothness;
        const point = new Vector3().lerpVectors(curr, next, t);
        smoothedPoints.push(point);
      }
    }

    smoothedPoints.push(points[points.length - 1].clone());
  }

  return new CatmullRomCurve3(smoothedPoints, closed, 'catmullrom', 0.5);
}
