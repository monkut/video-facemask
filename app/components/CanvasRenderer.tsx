import { useEffect, useRef, useState } from "react";
import type { FaceLandmarks } from "../services/faceDetector";
import { detectFaces } from "../services/faceDetector";

interface CanvasRendererProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  maskImage: HTMLImageElement | null;
  isActive: boolean;
  isExpanded?: boolean;
  onFaceDetected?: (detected: boolean) => void;
}

function drawMaskOnFace(
  ctx: CanvasRenderingContext2D,
  face: FaceLandmarks,
  mask: HTMLImageElement,
) {
  const { boundingBox, faceCenter, rotation } = face;
  const maskWidth = boundingBox.width * 1.3;
  const maskHeight = boundingBox.height * 1.3;

  ctx.save();
  ctx.translate(faceCenter.x, faceCenter.y);
  ctx.rotate(rotation);
  ctx.drawImage(mask, -maskWidth / 2, -maskHeight / 2, maskWidth, maskHeight);
  ctx.restore();
}

function mirrorFace(face: FaceLandmarks, w: number): FaceLandmarks {
  return {
    ...face,
    faceCenter: { x: w - face.faceCenter.x, y: face.faceCenter.y },
    boundingBox: {
      ...face.boundingBox,
      xMin: w - face.boundingBox.xMax,
      xMax: w - face.boundingBox.xMin,
    },
    rotation: -face.rotation,
  };
}

// Smooth interpolation between values
function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * factor;
}

// Smoothed face data for rendering
interface SmoothedFace {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

function smoothFace(
  current: SmoothedFace | null,
  target: FaceLandmarks,
  factor: number,
): SmoothedFace {
  if (!current) {
    return {
      x: target.faceCenter.x,
      y: target.faceCenter.y,
      width: target.boundingBox.width,
      height: target.boundingBox.height,
      rotation: target.rotation,
    };
  }
  return {
    x: lerp(current.x, target.faceCenter.x, factor),
    y: lerp(current.y, target.faceCenter.y, factor),
    width: lerp(current.width, target.boundingBox.width, factor),
    height: lerp(current.height, target.boundingBox.height, factor),
    rotation: lerp(current.rotation, target.rotation, factor),
  };
}

function drawSmoothedMask(
  ctx: CanvasRenderingContext2D,
  face: SmoothedFace,
  mask: HTMLImageElement,
) {
  const maskWidth = face.width * 1.3;
  const maskHeight = face.height * 1.3;

  ctx.save();
  ctx.translate(face.x, face.y);
  ctx.rotate(face.rotation);
  ctx.drawImage(mask, -maskWidth / 2, -maskHeight / 2, maskWidth, maskHeight);
  ctx.restore();
}

function drawVideoFrame(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  w: number,
  h: number,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.scale(-1, 1);
  ctx.drawImage(video, -w, 0, w, h);
  ctx.restore();
}

// Smoothing factor: lower = smoother but more lag, higher = more responsive but jittery
const SMOOTHING_FACTOR = 0.3;

export function CanvasRenderer({
  videoRef,
  maskImage,
  isActive,
  isExpanded = false,
  onFaceDetected,
}: CanvasRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>(0);
  const lastDetectedRef = useRef(false);
  // Use refs to avoid stale closures in the render loop
  const maskImageRef = useRef(maskImage);
  const onFaceDetectedRef = useRef(onFaceDetected);
  // Cache detected faces to avoid async issues in render loop
  const facesRef = useRef<FaceLandmarks[]>([]);
  // Smoothed face positions for smooth rendering
  const smoothedFaceRef = useRef<SmoothedFace | null>(null);
  // Track canvas display size for expanded mode
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 });

  // Calculate display size for expanded mode
  useEffect(() => {
    if (!isExpanded) return;

    const updateSize = () => {
      const video = videoRef.current;
      const videoWidth = video?.videoWidth || 640;
      const videoHeight = video?.videoHeight || 480;
      const aspectRatio = videoWidth / videoHeight;

      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const windowAspect = windowWidth / windowHeight;

      let width: number;
      let height: number;

      if (aspectRatio > windowAspect) {
        // Video is wider than window - fit to width
        width = windowWidth;
        height = windowWidth / aspectRatio;
      } else {
        // Video is taller than window - fit to height
        height = windowHeight;
        width = windowHeight * aspectRatio;
      }

      setDisplaySize({ width, height });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [isExpanded, videoRef]);

  // Keep refs updated
  useEffect(() => {
    maskImageRef.current = maskImage;
  }, [maskImage]);
  useEffect(() => {
    onFaceDetectedRef.current = onFaceDetected;
  }, [onFaceDetected]);

  // Run face detection in a separate loop
  useEffect(() => {
    if (!isActive) return;

    let running = true;

    const detectLoop = async () => {
      while (running) {
        const video = videoRef.current;
        if (video && video.readyState >= 2) {
          const faces = await detectFaces(video);
          facesRef.current = faces;

          const detected = faces.length > 0;
          if (detected !== lastDetectedRef.current) {
            lastDetectedRef.current = detected;
            onFaceDetectedRef.current?.(detected);
          }
        }
        // Small delay to avoid overwhelming the CPU
        await new Promise((r) => setTimeout(r, 50));
      }
    };

    detectLoop();

    return () => {
      running = false;
    };
  }, [isActive, videoRef]);

  // Synchronous render loop - no async/await
  useEffect(() => {
    if (!isActive) return;

    let running = true;

    const render = () => {
      if (!running) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!video || !canvas || !ctx) {
        animationFrameRef.current = requestAnimationFrame(render);
        return;
      }

      if (canvas.width !== video.videoWidth) canvas.width = video.videoWidth || 640;
      if (canvas.height !== video.videoHeight) canvas.height = video.videoHeight || 480;

      // Draw video frame
      drawVideoFrame(ctx, video, canvas.width, canvas.height);

      // Draw mask with smoothed face positions
      const currentMask = maskImageRef.current;
      const faces = facesRef.current;
      if (currentMask && faces.length > 0) {
        // Use first detected face (primary face)
        const mirrored = mirrorFace(faces[0], canvas.width);
        // Smooth the face position for fluid motion
        smoothedFaceRef.current = smoothFace(smoothedFaceRef.current, mirrored, SMOOTHING_FACTOR);
        drawSmoothedMask(ctx, smoothedFaceRef.current, currentMask);
      } else {
        // Reset smoothed position when no face detected
        smoothedFaceRef.current = null;
      }

      if (running) {
        animationFrameRef.current = requestAnimationFrame(render);
      }
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      running = false;
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isActive, videoRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`bg-black ${isExpanded ? "" : "w-full max-w-2xl rounded-lg shadow-lg"}`}
      style={
        isExpanded && displaySize.width > 0
          ? {
              width: displaySize.width,
              height: displaySize.height,
            }
          : undefined
      }
    />
  );
}
