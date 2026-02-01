interface LoadingViewProps {
  message: string;
}

export function LoadingView({ message }: LoadingViewProps) {
  return (
    <div className="w-full aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent mb-4" />
        <p className="text-gray-600 dark:text-gray-400">{message}</p>
      </div>
    </div>
  );
}

interface ErrorViewProps {
  error: string | null;
}

export function ErrorView({ error }: ErrorViewProps) {
  return (
    <div className="w-full aspect-video bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
      <div className="text-center p-6">
        <p className="text-red-600 dark:text-red-400 font-medium mb-2">Failed to initialize</p>
        <p className="text-red-500 dark:text-red-300 text-sm">
          {error || "Could not load the face detection model."}
        </p>
      </div>
    </div>
  );
}

interface ReadyViewProps {
  isDenied: boolean;
  onStart: () => void;
}

export function ReadyView({ isDenied, onStart }: ReadyViewProps) {
  return (
    <div className="w-full aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
      {isDenied ? (
        <div className="text-center p-6">
          <p className="text-amber-600 dark:text-amber-400 font-medium mb-2">
            Camera access denied
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Please allow camera access in your browser settings.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={onStart}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-lg"
        >
          Start Camera
        </button>
      )}
    </div>
  );
}
