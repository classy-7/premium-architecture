import { Suspense, lazy, Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isSmallScreen = () => typeof window !== 'undefined' && window.innerWidth < 640;

type SceneCanvasProps = {
  children: ReactNode;
  className?: string;
  cameraZ?: number;
  onCreated?: () => void;
};

export function SceneCanvas({ children, className = '', cameraZ = 7 }: SceneCanvasProps) {
  if (prefersReducedMotion() || isSmallScreen()) {
    return <div className={className} aria-hidden="true" />;
  }
  return (
    <div className={className} aria-hidden="true">
      <SceneErrorBoundary>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.4, cameraZ], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
