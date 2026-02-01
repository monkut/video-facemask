import { lazy, Suspense } from "react";
import type { Route } from "./+types/home";

const FaceMaskApp = lazy(() =>
  import("../components/FaceMaskApp").then((m) => ({ default: m.FaceMaskApp })),
);

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Face Mask App" },
    {
      name: "description",
      content: "Real-time face mask overlay powered by AI",
    },
  ];
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent mb-4" />
        <p className="text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <FaceMaskApp />
    </Suspense>
  );
}
