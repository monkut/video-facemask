import { useCallback, useEffect, useState } from "react";
import { useCamera } from "../hooks/useCamera";
import {
  getLoadingStep,
  initFaceDetector,
  isDetectorLoading,
  isDetectorReady,
} from "../services/faceDetector";
import type { MaskOption } from "./MaskSelector";
import { VideoArea } from "./VideoArea";

type AppStatus = "initializing" | "ready" | "active" | "error";

function useFaceDetectorInit() {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [step, setStep] = useState("Preparing...");

  useEffect(() => {
    let mounted = true;

    const intervalId = setInterval(() => {
      if (!mounted) return;
      setStep(getLoadingStep());
      // Check if detector became ready (handles React Strict Mode race condition)
      if (isDetectorReady() && status === "loading") {
        setStatus("ready");
      }
    }, 100);

    initFaceDetector()
      .then(() => {
        if (mounted && isDetectorReady()) setStatus("ready");
      })
      .catch(() => {
        if (mounted) setStatus("error");
      });

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, [status]);

  return { status, step };
}

function useMaskImage(mask: MaskOption | null) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!mask) return setImg(null);
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => setImg(image);
    image.onerror = (err) => console.error("[Mask] Failed to load:", mask.id, err);
    image.src = mask.src;
  }, [mask]);
  return img;
}

function getAppStatus(model: string, camera: string): AppStatus {
  if (model === "error") return "error";
  if (model === "loading" || isDetectorLoading()) return "initializing";
  return camera === "active" ? "active" : "ready";
}

export function FaceMaskApp() {
  const { videoRef, status: camStatus, error: camError, startCamera } = useCamera();
  const { status: modelStatus, step } = useFaceDetectorInit();
  const [mask, setMask] = useState<MaskOption | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showFaceDetect, setShowFaceDetect] = useState(true);
  const maskImage = useMaskImage(mask);

  const appStatus = getAppStatus(modelStatus, camStatus);

  return (
    <div
      className={`min-h-screen flex flex-col items-center ${
        isExpanded ? "p-0 justify-center" : "p-4"
      }`}
    >
      <video ref={videoRef} className="hidden" playsInline muted />
      <VideoArea
        appStatus={appStatus}
        loadingStep={step}
        cameraError={camError}
        cameraStatus={camStatus}
        videoRef={videoRef}
        maskImage={maskImage}
        faceDetected={faceDetected}
        isExpanded={isExpanded}
        selectedMaskId={mask?.id ?? null}
        showFaceDetect={showFaceDetect}
        onStart={useCallback(() => startCamera(), [startCamera])}
        onFaceDetected={useCallback((d: boolean) => setFaceDetected(d), [])}
        onToggleExpand={useCallback(() => setIsExpanded((e) => !e), [])}
        onSelectMask={setMask}
        onToggleShowFaceDetect={useCallback(() => setShowFaceDetect((s) => !s), [])}
      />
    </div>
  );
}
