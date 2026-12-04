import { Float, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';

function Backpack() {
  return (
    <group>
      <RoundedBox args={[0.62, 0.76, 0.3]} radius={0.1} smoothness={3}>
        <meshStandardMaterial color="#f4f4f5" roughness={0.38} metalness={0.08} />
      </RoundedBox>
      <RoundedBox position={[0, -0.18, 0.19]} args={[0.46, 0.3, 0.1]} radius={0.07} smoothness={3}>
        <meshStandardMaterial color="#d4d4d8" roughness={0.48} />
      </RoundedBox>
      <mesh position={[0, 0.48, 0]}>
        <torusGeometry args={[0.13, 0.035, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#a1a1aa" roughness={0.42} metalness={0.18} />
      </mesh>
    </group>
  );
}

function Headphones() {
  return (
    <group>
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.34, 0.065, 10, 32, Math.PI]} />
        <meshStandardMaterial color="#e4e4e7" roughness={0.3} metalness={0.2} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.34, -0.04, 0]}>
          <RoundedBox args={[0.17, 0.25, 0.16]} radius={0.06} smoothness={3}>
            <meshStandardMaterial color="#a1a1aa" roughness={0.35} metalness={0.12} />
          </RoundedBox>
          <RoundedBox position={[0, 0, 0.085]} args={[0.1, 0.17, 0.035]} radius={0.04} smoothness={3}>
            <meshStandardMaterial color="#27272a" roughness={0.52} />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

function Keys() {
  return (
    <group rotation={[0, 0, -0.35]}>
      <mesh position={[-0.15, 0.04, 0]}>
        <torusGeometry args={[0.13, 0.035, 8, 20]} />
        <meshStandardMaterial color="#d4d4d8" roughness={0.25} metalness={0.7} />
      </mesh>
      <RoundedBox position={[0.15, 0.04, 0]} args={[0.38, 0.07, 0.07]} radius={0.025} smoothness={2}>
        <meshStandardMaterial color="#f4f4f5" roughness={0.25} metalness={0.62} />
      </RoundedBox>
      <RoundedBox position={[0.29, -0.04, 0]} args={[0.07, 0.13, 0.07]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color="#a1a1aa" roughness={0.3} metalness={0.55} />
      </RoundedBox>
    </group>
  );
}

function Bottle() {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.16, 0.19, 0.72, 24]} />
        <meshStandardMaterial color="#e4e4e7" roughness={0.28} metalness={0.16} />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.12, 0.13, 0.12, 20]} />
        <meshStandardMaterial color="#71717a" roughness={0.36} />
      </mesh>
      <mesh position={[0, -0.08, 0.16]}>
        <boxGeometry args={[0.2, 0.035, 0.012]} />
        <meshStandardMaterial color="#a1a1aa" roughness={0.4} />
      </mesh>
    </group>
  );
}

function Wallet() {
  return (
    <group>
      <RoundedBox args={[0.62, 0.42, 0.14]} radius={0.07} smoothness={3}>
        <meshStandardMaterial color="#71717a" roughness={0.44} metalness={0.08} />
      </RoundedBox>
      <RoundedBox position={[0, 0, 0.08]} args={[0.16, 0.44, 0.025]} radius={0.025} smoothness={2}>
        <meshStandardMaterial color="#d4d4d8" roughness={0.38} />
      </RoundedBox>
    </group>
  );
}

function Smartphone() {
  return (
    <group>
      <RoundedBox args={[0.38, 0.68, 0.075]} radius={0.06} smoothness={3}>
        <meshStandardMaterial color="#d4d4d8" roughness={0.24} metalness={0.32} />
      </RoundedBox>
      <RoundedBox position={[0, 0, 0.041]} args={[0.32, 0.57, 0.012]} radius={0.035} smoothness={3}>
        <meshStandardMaterial color="#27272a" roughness={0.35} metalness={0.12} />
      </RoundedBox>
      <mesh position={[0, -0.28, 0.05]}>
        <circleGeometry args={[0.025, 16]} />
        <meshStandardMaterial color="#a1a1aa" roughness={0.3} />
      </mesh>
    </group>
  );
}

function SceneObjects() {
  return (
    <>
      <Float position={[-1.02, 0.62, -0.35]} speed={1.1} rotationIntensity={0.16} floatIntensity={0.2}>
        <group rotation={[0.08, -0.3, -0.12]} scale={0.82}>
          <Backpack />
        </group>
      </Float>
      <Float position={[0, 0.42, -0.1]} speed={1.3} rotationIntensity={0.2} floatIntensity={0.24}>
        <group rotation={[0.05, 0.18, 0.12]} scale={0.82}>
          <Headphones />
        </group>
      </Float>
      <Float position={[1.16, 0.72, 0.2]} speed={1.5} rotationIntensity={0.28} floatIntensity={0.22}>
        <group scale={0.82}>
          <Keys />
        </group>
      </Float>
      <Float position={[-1.2, -0.65, 0.25]} speed={1.2} rotationIntensity={0.2} floatIntensity={0.22}>
        <group rotation={[0.08, -0.25, 0.16]} scale={0.82}>
          <Smartphone />
        </group>
      </Float>
      <Float position={[0.42, -0.68, 0.05]} speed={1.4} rotationIntensity={0.22} floatIntensity={0.24}>
        <group rotation={[0.05, 0.22, -0.1]} scale={0.86}>
          <Wallet />
        </group>
      </Float>
      <Float position={[1.25, -0.38, -0.2]} speed={1.25} rotationIntensity={0.18} floatIntensity={0.2}>
        <group rotation={[0.04, -0.18, -0.12]} scale={0.78}>
          <Bottle />
        </group>
      </Float>
    </>
  );
}

function PointerTilt({ pointerRef }) {
  const groupRef = useRef(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const pointer = pointerRef.current;
    const damping = 1 - Math.exp(-delta * 3);
    groupRef.current.rotation.x += (-pointer.y * 0.12 - groupRef.current.rotation.x) * damping;
    groupRef.current.rotation.y += (pointer.x * 0.15 - groupRef.current.rotation.y) * damping;
  });

  return (
    <group ref={groupRef}>
      <SceneObjects />
    </group>
  );
}

export default function HeroScene({ pointerRef }) {
  return (
    <Canvas
      aria-hidden="true"
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      className="hero-scene-canvas"
      dpr={[1, 1.35]}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <ambientLight intensity={1.45} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <pointLight position={[-3, -2, 2]} intensity={0.75} color="#a1a1aa" />
      <PointerTilt pointerRef={pointerRef} />
    </Canvas>
  );
}
