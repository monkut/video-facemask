import type { BlazeFaceModel, NormalizedFace } from "@tensorflow-models/blazeface";

let detector: BlazeFaceModel | null = null;
let isLoading = false;
let loadingStep = "Preparing...";

export function getLoadingStep(): string {
  return loadingStep;
}

export interface FaceLandmarks {
  boundingBox: {
    xMin: number;
    yMin: number;
    xMax: number;
    yMax: number;
    width: number;
    height: number;
  };
  faceCenter: { x: number; y: number };
  faceWidth: number;
  faceHeight: number;
  rotation: number;
}

function extractFaceLandmarks(face: NormalizedFace): FaceLandmarks {
  const topLeft = face.topLeft as [number, number];
  const bottomRight = face.bottomRight as [number, number];

  const xMin = topLeft[0];
  const yMin = topLeft[1];
  const xMax = bottomRight[0];
  const yMax = bottomRight[1];
  const width = xMax - xMin;
  const height = yMax - yMin;

  // Face center
  const faceCenter = {
    x: xMin + width / 2,
    y: yMin + height / 2,
  };

  // Use landmarks if available for rotation (eyes)
  let rotation = 0;
  if (face.landmarks && Array.isArray(face.landmarks) && face.landmarks.length >= 2) {
    const rightEye = face.landmarks[0];
    const leftEye = face.landmarks[1];
    if (Array.isArray(rightEye) && Array.isArray(leftEye)) {
      rotation = Math.atan2(leftEye[1] - rightEye[1], leftEye[0] - rightEye[0]);
    }
  }

  return {
    boundingBox: { xMin, yMin, xMax, yMax, width, height },
    faceCenter,
    faceWidth: width,
    faceHeight: height,
    rotation,
  };
}

export async function initFaceDetector(): Promise<void> {
  if (typeof window === "undefined") return;
  if (detector || isLoading) return;
  isLoading = true;

  try {
    loadingStep = "Loading TensorFlow.js...";
    const tf = await import("@tensorflow/tfjs");

    loadingStep = "Setting up GPU backend...";
    try {
      await tf.setBackend("webgl");
    } catch {
      loadingStep = "WebGL unavailable, using CPU...";
      await tf.setBackend("cpu");
    }
    await tf.ready();
    console.log("[FaceDetector] TensorFlow backend:", tf.getBackend());

    loadingStep = "Loading face detection model...";
    const blazeface = await import("@tensorflow-models/blazeface");

    loadingStep = "Initializing detector...";
    detector = await blazeface.load();
    console.log("[FaceDetector] BlazeFace model loaded");

    loadingStep = "Ready";
  } catch (err) {
    console.error("[FaceDetector] Init error:", err);
    loadingStep = `Error: ${err instanceof Error ? err.message : "Unknown error"}`;
    throw err;
  } finally {
    isLoading = false;
  }
}

export async function detectFaces(video: HTMLVideoElement): Promise<FaceLandmarks[]> {
  if (!detector || video.readyState < 2) return [];

  try {
    const predictions = await detector.estimateFaces(video, false);
    return predictions.map(extractFaceLandmarks);
  } catch (err) {
    console.error("[detectFaces] Error:", err);
    return [];
  }
}

export function isDetectorReady(): boolean {
  return detector !== null;
}

export function isDetectorLoading(): boolean {
  return isLoading;
}
