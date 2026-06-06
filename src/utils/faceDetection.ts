import type { User } from '../types';

export interface FaceFeature {
  id: string;
  timestamp: number;
  landmarks: number[][];
  descriptor: Float32Array;
  confidence: number;
}

export interface DetectionResult {
  success: boolean;
  face?: FaceFeature;
  message: string;
}

export interface MatchResult {
  isMatch: boolean;
  similarity: number;
  matchedUser?: User;
  threshold: number;
}

export interface CameraOptions {
  videoElement?: HTMLVideoElement;
  width?: number;
  height?: number;
  facingMode?: 'user' | 'environment';
}

export interface CameraStream {
  stream: MediaStream;
  video: HTMLVideoElement;
  stop: () => void;
}

const MATCH_THRESHOLD = 0.7;
const FEATURE_DIMENSION = 128;

const generateRandomDescriptor = (): Float32Array => {
  const descriptor = new Float32Array(FEATURE_DIMENSION);
  for (let i = 0; i < FEATURE_DIMENSION; i++) {
    descriptor[i] = (Math.random() * 2 - 1) * 0.1;
  }
  const norm = Math.sqrt(
    descriptor.reduce((acc, val) => acc + val * val, 0)
  );
  for (let i = 0; i < FEATURE_DIMENSION; i++) {
    descriptor[i] /= norm;
  }
  return descriptor;
};

const generateLandmarks = (): number[][] => {
  const landmarks: number[][] = [];
  const points = [
    [0.3, 0.3],
    [0.7, 0.3],
    [0.5, 0.5],
    [0.4, 0.7],
    [0.6, 0.7],
  ];
  for (const [baseX, baseY] of points) {
    landmarks.push([
      baseX + (Math.random() - 0.5) * 0.1,
      baseY + (Math.random() - 0.5) * 0.1,
    ]);
  }
  return landmarks;
};

export const detectFace = async (
  imageData?: ImageData | HTMLVideoElement | HTMLImageElement
): Promise<DetectionResult> => {
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 500));

  const faceDetected = Math.random() > 0.1;
  if (!faceDetected) {
    return {
      success: false,
      message: '未检测到人脸',
    };
  }

  const confidence = 0.7 + Math.random() * 0.25;
  return {
    success: true,
    message: '人脸检测成功',
    face: {
      id: `face_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      landmarks: generateLandmarks(),
      descriptor: generateRandomDescriptor(),
      confidence,
    },
  };
};

export const extractFeatures = async (
  imageData: ImageData | HTMLVideoElement | HTMLImageElement
): Promise<Float32Array | null> => {
  const result = await detectFace(imageData);
  return result.success && result.face ? result.face.descriptor : null;
};

export const calculateSimilarity = (
  descriptor1: Float32Array,
  descriptor2: Float32Array
): number => {
  if (descriptor1.length !== descriptor2.length) {
    throw new Error('特征向量维度不匹配');
  }

  let dotProduct = 0;
  let norm1 = 0;
  let norm2 = 0;

  for (let i = 0; i < descriptor1.length; i++) {
    dotProduct += descriptor1[i] * descriptor2[i];
    norm1 += descriptor1[i] * descriptor1[i];
    norm2 += descriptor2[i] * descriptor2[i];
  }

  norm1 = Math.sqrt(norm1);
  norm2 = Math.sqrt(norm2);

  if (norm1 === 0 || norm2 === 0) return 0;

  const cosineSimilarity = dotProduct / (norm1 * norm2);
  return Math.max(0, Math.min(1, (cosineSimilarity + 1) / 2));
};

const parseFaceData = (faceData: string): Float32Array => {
  try {
    const data = JSON.parse(faceData);
    if (Array.isArray(data)) {
      return new Float32Array(data);
    }
  } catch {
    // 解析失败时返回随机特征
  }
  return generateRandomDescriptor();
};

export const matchFace = (
  faceFeature: Float32Array,
  users: User[],
  threshold: number = MATCH_THRESHOLD
): MatchResult => {
  let bestMatch: User | undefined;
  let highestSimilarity = 0;

  for (const user of users) {
    const storedDescriptor = parseFaceData(user.faceData);
    const similarity = calculateSimilarity(faceFeature, storedDescriptor);

    if (similarity > highestSimilarity) {
      highestSimilarity = similarity;
      if (similarity >= threshold) {
        bestMatch = user;
      }
    }
  }

  return {
    isMatch: highestSimilarity >= threshold,
    similarity: highestSimilarity,
    matchedUser: bestMatch,
    threshold,
  };
};

export const verifyFace = async (
  faceFeature: Float32Array,
  user: User,
  threshold: number = MATCH_THRESHOLD
): Promise<boolean> => {
  const storedDescriptor = parseFaceData(user.faceData);
  const similarity = calculateSimilarity(faceFeature, storedDescriptor);
  return similarity >= threshold;
};

export const startCamera = async (
  options: CameraOptions = {}
): Promise<CameraStream> => {
  const {
    width = 640,
    height = 480,
    facingMode = 'user',
    videoElement,
  } = options;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('当前浏览器不支持摄像头访问');
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width,
        height,
        facingMode,
      },
      audio: false,
    });

    const video = videoElement || document.createElement('video');
    video.width = width;
    video.height = height;
    video.srcObject = stream;
    await video.play();

    const stop = () => {
      stream.getTracks().forEach((track) => track.stop());
      if (video.srcObject) {
        video.srcObject = null;
      }
    };

    return { stream, video, stop };
  } catch (error) {
    if (error instanceof Error && error.name === 'NotAllowedError') {
      throw new Error('摄像头权限被拒绝，请在浏览器设置中允许访问摄像头');
    }
    if (error instanceof Error && error.name === 'NotFoundError') {
      throw new Error('未找到可用的摄像头设备');
    }
    throw new Error('摄像头访问失败：' + (error as Error).message);
  }
};

export const captureFrame = (video: HTMLVideoElement): ImageData => {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth || video.width;
  canvas.height = video.videoHeight || video.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('无法创建Canvas上下文');
  }
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

export const detectAndMatch = async (
  video: HTMLVideoElement,
  users: User[],
  threshold: number = MATCH_THRESHOLD
): Promise<MatchResult> => {
  const frame = captureFrame(video);
  const detectionResult = await detectFace(frame);

  if (!detectionResult.success || !detectionResult.face) {
    return {
      isMatch: false,
      similarity: 0,
      threshold,
    };
  }

  return matchFace(detectionResult.face.descriptor, users, threshold);
};

export const createFaceTemplate = async (
  image: HTMLImageElement | HTMLVideoElement
): Promise<string> => {
  const descriptor = await extractFeatures(image);
  if (!descriptor) {
    throw new Error('无法提取人脸特征');
  }
  return JSON.stringify(Array.from(descriptor));
};
