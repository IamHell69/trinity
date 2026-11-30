import { Component, Suspense, lazy, type ReactNode } from 'react';

const LazySpline = lazy(() => import('@splinetool/react-spline'));

interface SplineErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface SplineErrorBoundaryState {
  hasError: boolean;
}

class SplineErrorBoundary extends Component<
  SplineErrorBoundaryProps,
  SplineErrorBoundaryState
> {
  state: SplineErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SplineErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface SplineSceneSlotProps {
  sceneUrl: string;
  fallback: ReactNode;
}

export function SplineSceneSlot({ sceneUrl, fallback }: SplineSceneSlotProps) {
  if (!sceneUrl.trim()) {
    return <>{fallback}</>;
  }

  return (
    <SplineErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <div className="spline-embed-shell">
          <LazySpline scene={sceneUrl.trim()} />
        </div>
      </Suspense>
    </SplineErrorBoundary>
  );
}

