import { useCallback, useEffect, useRef, useState } from "react";

export type CameraStatus = "idle" | "requesting" | "active" | "denied" | "error";

interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  error: string | null;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
}

function stopMediaTracks(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

function parseCameraError(err: unknown): { status: CameraStatus; message: string } {
  if (!(err instanceof Error)) {
    return { status: "error", message: "An unknown error occurred." };
  }
  if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
    return { status: "denied", message: "Camera permission was denied." };
  }
  if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
    return { status: "error", message: "No camera device found." };
  }
  return { status: "error", message: err.message };
}

export function useCamera(): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    stopMediaTracks(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus("idle");
  }, []);

  const startCamera = useCallback(async () => {
    if (status === "active" || status === "requesting") return;
    setStatus("requesting");
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setStatus("active");
      }
    } catch (err) {
      const { status: errStatus, message } = parseCameraError(err);
      setStatus(errStatus);
      setError(message);
    }
  }, [status]);

  useEffect(() => () => stopMediaTracks(streamRef.current), []);

  return { videoRef, status, error, startCamera, stopCamera };
}
