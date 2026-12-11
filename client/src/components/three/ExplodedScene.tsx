import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Exploded-view showcase. `progress` goes 0 (assembled) to 1 (fully exploded),
 * driven by the parent from scroll position. Mouse adds depth-based parallax.
 */

type Layer = {
  ref: React.RefObject<THREE.Group | null>;
  spread: number;
  baseY: number;
};

function GlassPanel({ w, h, position, tint }: { w: number; h: number; position: [number, number, number]; tint: string }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[w, h, 0.06]} />
        <meshPhysicalMaterial
          color={tint}
          transmission={0.92}
          thickness={0.4}
          roughness={0.12}
          ior={1.4}
          transparent
          opacity={0.9}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, h / 2 - 0.12, 0.04]}>
        <boxGeometry args={[w * 0.6, 0.045, 0.02]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.7} />
      </mesh>
      <mesh position={[-w * 0.18, 0, 0.04]}>
        <boxGeometry args={[w * 0.35, 0.045, 0.02]} />
        <meshBasicMaterial color="#8b7cf6" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, -h / 4, 0.04]}>
        <boxGeometry args={[w * 0.8, 0.03, 0.02]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.16} />
      </mesh>
    </group>
  );
}

function RoutingGrid({ nodes }: { nodes: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: nodes }, (_, i) => {
        const a = (i / nodes) * Math.PI * 2;
        return { pos: [Math.cos(a) * 1.9, Math.sin(a) * 0.5, Math.sin(a) * 1.2] as [number, number, number], key: i };
      }),
    [nodes]
  );
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.35;
  });
  return (
    <group ref={ref}>
      {items.map(({ pos, key }) => (
        <mesh key={key} position={pos} rotation={[0.4, 0.6, 0.1]}>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
          <meshPhysicalMaterial color="#1d2340" roughness={0.2} metalness={0.6} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
}

function Label({ children, position }: { children: string; position: [number, number, number] }) {
  return (
    <Html position={position} center distanceFactor={9} zIndexRange={[10, 0]}>
      <div className="pointer-events-none select-none whitespace-nowrap rounded-full border border-white/15 bg-surface-950/80 px-2.5 py-1 font-sans text-[10px] font-medium tracking-wide text-ink-200 backdrop-blur-sm">
        {children}
      </div>
    </Html>
  );
}

export default function ExplodedScene({ progress }: { progress: number }) {
  const root = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const ingestRef = useRef<THREE.Group>(null);
  const routingRef = useRef<THREE.Group>(null);
  const analyticsRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    const ease = p * p * (3 - 2 * p);

    const layers: Layer[] = [
      { ref: coreRef, spread: 0, baseY: 0 },
      { ref: ingestRef, spread: 1.5, baseY: 0.1 },
      { ref: routingRef, spread: 2.9, baseY: 0 },
      { ref: analyticsRef, spread: 4.3, baseY: -0.1 },
      { ref: shieldRef, spread: 5.6, baseY: 0 },
    ];
    for (const layer of layers) {
      if (!layer.ref.current) continue;
      const dir = layer.spread === 0 ? 0 : layer.spread >= 3 ? -1 : 1;
      layer.ref.current.position.y = THREE.MathUtils.lerp(
        layer.ref.current.position.y,
        layer.baseY + dir * layer.spread * ease * 0.55,
        0.08
      );
    }
    if (ingestRef.current) ingestRef.current.rotation.y += delta * (0.25 + ease * 0.5);
    if (routingRef.current) routingRef.current.rotation.y -= delta * 0.18;
    if (analyticsRef.current) analyticsRef.current.rotation.y += delta * 0.1;
    if (shieldRef.current) shieldRef.current.rotation.y += delta * 0.05;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.2;
      const s = 1 + Math.sin(t * 1.2) * 0.03;
      coreRef.current.scale.setScalar(s);
    }

    if (root.current) {
      root.current.rotation.y = THREE.MathUtils.lerp(root.current.rotation.y, pointer.x * 0.35, 0.04);
      root.current.rotation.x = THREE.MathUtils.lerp(root.current.rotation.x, pointer.y * 0.18, 0.04);
      root.current.position.z = THREE.MathUtils.lerp(root.current.position.z, ease * -1.2, 0.06);
    }
  });

  return (
    <group ref={root}>
      {/* Core — the data plane */}
      <group ref={coreRef}>
        <mesh>
          <icosahedronGeometry args={[0.95, 2]} />
          <meshPhysicalMaterial
            color="#151a35"
            emissive="#7561e8"
            emissiveIntensity={0.7}
            roughness={0.15}
            metalness={0.3}
            clearcoat={1}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.3, 1]} />
          <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.25} />
        </mesh>
        <pointLight intensity={10} distance={7} color="#8b7cf6" />
        <Label position={[0, 1.55, 0]}>Event core</Label>
      </group>

      {/* Ingest ring */}
      <group ref={ingestRef}>
        <mesh rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[2.1, 0.035, 12, 96]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.55} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 2.1, Math.sin(a) * 2.1 * Math.cos(Math.PI / 2.4), Math.sin(a) * 2.1 * Math.sin(Math.PI / 2.4)]}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshBasicMaterial color="#7dd3fc" />
            </mesh>
          );
        })}
        <Label position={[0, 0.5, 2.2]}>Ingest ring</Label>
      </group>

      {/* Routing grid */}
      <group ref={routingRef}>
        <RoutingGrid nodes={14} />
        <Label position={[0, -0.8, 2.1]}>Smart routing</Label>
      </group>

      {/* Analytics glass panels */}
      <group ref={analyticsRef}>
        <Float speed={1.6} floatIntensity={0.4} rotationIntensity={0.2}>
          <GlassPanel w={1.7} h={1.1} position={[-2.4, 0.3, 0]} tint="#8b7cf6" />
        </Float>
        <Float speed={1.3} floatIntensity={0.5} rotationIntensity={0.15}>
          <GlassPanel w={1.5} h={1.0} position={[2.4, -0.2, 0.2]} tint="#22d3ee" />
        </Float>
        <Float speed={1.8} floatIntensity={0.35} rotationIntensity={0.25}>
          <GlassPanel w={1.3} h={0.9} position={[0.2, -0.9, 1.6]} tint="#8b7cf6" />
        </Float>
        <Label position={[0, 0.4, 1.9]}>Live analytics</Label>
      </group>

      {/* Outer alert shield */}
      <group ref={shieldRef}>
        <mesh>
          <sphereGeometry args={[2.7, 24, 24]} />
          <meshBasicMaterial color="#8b7cf6" wireframe transparent opacity={0.08} />
        </mesh>
        <Label position={[0, 2.9, 0]}>Alerting shield</Label>
      </group>

      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 5, 6]} intensity={1.2} color="#c4b5fd" />
      <directionalLight position={[-5, -2, -3]} intensity={0.6} color="#22d3ee" />
    </group>
  );
}
