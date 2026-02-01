import { CanvasRenderer } from "./CanvasRenderer";
import { FaceDetectionIndicator } from "./FaceDetectionIndicator";
import { ErrorView, LoadingView, ReadyView } from "./StatusViews";
import type { MaskOption } from "./MaskSelector";
import { AVAILABLE_MASKS } from "./MaskSelector";
import { useState } from "react";

type AppStatus = "initializing" | "ready" | "active" | "error";

interface VideoAreaProps {
  appStatus: AppStatus;
  loadingStep: string;
  cameraError: string | null;
  cameraStatus: string;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  maskImage: HTMLImageElement | null;
  faceDetected: boolean;
  isExpanded: boolean;
  selectedMaskId: string | null;
  showFaceDetect: boolean;
  onStart: () => void;
  onFaceDetected: (detected: boolean) => void;
  onToggleExpand: () => void;
  onSelectMask: (mask: MaskOption | null) => void;
  onToggleShowFaceDetect: () => void;
}

function SettingsButton({
  selectedMaskId,
  showFaceDetect,
  onSelectMask,
  onToggleShowFaceDetect,
}: {
  selectedMaskId: string | null;
  showFaceDetect: boolean;
  onSelectMask: (mask: MaskOption | null) => void;
  onToggleShowFaceDetect: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 bg-black/50 hover:bg-black/70 rounded-lg text-white transition-colors"
        title="Settings"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 min-w-48 z-10">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Mask</div>
          <div className="flex flex-wrap gap-2 mb-3">
            <button
              type="button"
              onClick={() => onSelectMask(null)}
              className={`p-2 rounded border-2 transition-all ${
                selectedMaskId === null
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30"
                  : "border-gray-200 dark:border-gray-600 hover:border-gray-300"
              }`}
              title="None"
            >
              <span className="text-sm">None</span>
            </button>
            {AVAILABLE_MASKS.map((mask) => (
              <button
                key={mask.id}
                type="button"
                onClick={() => onSelectMask(mask)}
                className={`p-1 rounded border-2 transition-all ${
                  selectedMaskId === mask.id
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30"
                    : "border-gray-200 dark:border-gray-600 hover:border-gray-300"
                }`}
                title={mask.name}
              >
                <img src={mask.src} alt={mask.name} className="w-8 h-8 object-contain" />
              </button>
            ))}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-600 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={showFaceDetect}
                onChange={onToggleShowFaceDetect}
                className="w-4 h-4 rounded"
              />
              Show face detect
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

export function VideoArea({
  appStatus,
  loadingStep,
  cameraError,
  cameraStatus,
  videoRef,
  maskImage,
  faceDetected,
  isExpanded,
  selectedMaskId,
  showFaceDetect,
  onStart,
  onFaceDetected,
  onToggleExpand,
  onSelectMask,
  onToggleShowFaceDetect,
}: VideoAreaProps) {
  return (
    <div
      className={`relative bg-black flex items-center justify-center ${
        isExpanded ? "fixed inset-0 z-50" : "w-full max-w-2xl"
      }`}
    >
      {appStatus === "initializing" && <LoadingView message={loadingStep} />}
      {appStatus === "error" && <ErrorView error={cameraError} />}
      {appStatus === "ready" && (
        <ReadyView isDenied={cameraStatus === "denied"} onStart={onStart} />
      )}
      {appStatus === "active" && (
        <>
          <CanvasRenderer
            videoRef={videoRef}
            maskImage={maskImage}
            isActive
            isExpanded={isExpanded}
            onFaceDetected={onFaceDetected}
          />
          {showFaceDetect && (
            <div className="absolute top-4 left-4">
              <FaceDetectionIndicator isDetected={faceDetected} />
            </div>
          )}
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              type="button"
              onClick={onToggleExpand}
              className="p-2 bg-black/50 hover:bg-black/70 rounded-lg text-white transition-colors"
              title={isExpanded ? "Exit Fill Mode" : "Fill Window"}
            >
              {isExpanded ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                </svg>
              )}
            </button>
            <SettingsButton
              selectedMaskId={selectedMaskId}
              showFaceDetect={showFaceDetect}
              onSelectMask={onSelectMask}
              onToggleShowFaceDetect={onToggleShowFaceDetect}
            />
          </div>
        </>
      )}
    </div>
  );
}
