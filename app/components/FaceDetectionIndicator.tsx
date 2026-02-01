interface FaceDetectionIndicatorProps {
  isDetected: boolean;
}

export function FaceDetectionIndicator({ isDetected }: FaceDetectionIndicatorProps) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-800/80 backdrop-blur-sm">
      <div
        className={`w-3 h-3 rounded-full ${
          isDetected ? "bg-green-500 animate-pulse" : "bg-red-500"
        }`}
      />
      <span className="text-sm text-white font-medium">
        {isDetected ? "Face Detected" : "No Face Detected"}
      </span>
    </div>
  );
}
