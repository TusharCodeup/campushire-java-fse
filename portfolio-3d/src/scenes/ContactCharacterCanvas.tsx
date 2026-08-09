import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef } from "react";
import * as THREE from "three";

export type CharacterMode = "idle" | "walk" | "run" | "success";

export default function ContactCharacterCanvas({ mode }: { mode: CharacterMode }) {
  return (
    <Canvas className="contact-canvas" dpr={[1, 1.6]} camera={{ position: [0, 1.25, 5.1], fov: 42 }}>
      <Suspense fallback={null}>
        <color attach="background" args={["#070303"]} />
        <fog attach="fog" args={["#070303", 5, 13]} />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <pointLight position={[0, 2, 2]} color="#ff233a" intensity={6} distance={8} />
        <MessageGuide mode={mode} />
        <RiftFloor mode={mode} />
      </Suspense>
    </Canvas>
  );
}

function MessageGuide({ mode }: { mode: CharacterMode }) {
  const root = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Mesh>(null);
  const rightArm = useRef<THREE.Mesh>(null);
  const leftLeg = useRef<THREE.Mesh>(null);
  const rightLeg = useRef<THREE.Mesh>(null);
  const aura = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const speed = mode === "run" || mode === "success" ? 8 : mode === "walk" ? 4 : 1.6;
    const power = mode === "idle" ? 0.1 : mode === "walk" ? 0.38 : 0.72;

    if (root.current) {
      root.current.position.y = -0.15 + Math.sin(t * 2.2) * (mode === "idle" ? 0.025 : 0.06);
      root.current.rotation.y += (Math.sin(t * 0.8) * 0.1 - root.current.rotation.y) * delta * 3;
    }

    if (leftArm.current) leftArm.current.rotation.x = Math.sin(t * speed) * power;
    if (rightArm.current) rightArm.current.rotation.x = -Math.sin(t * speed) * power;
    if (leftLeg.current) leftLeg.current.rotation.x = -Math.sin(t * speed) * power;
    if (rightLeg.current) rightLeg.current.rotation.x = Math.sin(t * speed) * power;
    if (aura.current) {
      aura.current.rotation.z += delta * (mode === "success" ? 2.2 : 0.8);
      aura.current.scale.setScalar(1 + Math.sin(t * 5) * (mode === "success" ? 0.12 : 0.04));
    }
  });

  return (
    <group ref={root} scale={1.35} position={[0, -0.15, 0]}>
      <mesh castShadow position={[0, 1.38, 0]}>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial color="#f0c294" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.55, -0.03]}>
        <sphereGeometry args={[0.28, 16, 16]} />
        <meshStandardMaterial color="#21100f" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 0.82, 0]}>
        <boxGeometry args={[0.58, 0.82, 0.28]} />
        <meshStandardMaterial color="#b70818" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.82, -0.16]}>
        <boxGeometry args={[0.42, 0.62, 0.05]} />
        <meshStandardMaterial color="#ead9ca" roughness={0.6} />
      </mesh>
      <mesh ref={leftArm} castShadow position={[-0.43, 0.9, 0]}>
        <capsuleGeometry args={[0.065, 0.65, 5, 10]} />
        <meshStandardMaterial color="#b70818" roughness={0.6} />
      </mesh>
      <mesh ref={rightArm} castShadow position={[0.43, 0.9, 0]}>
        <capsuleGeometry args={[0.065, 0.65, 5, 10]} />
        <meshStandardMaterial color="#b70818" roughness={0.6} />
      </mesh>
      <mesh ref={leftLeg} castShadow position={[-0.16, 0.24, 0]}>
        <capsuleGeometry args={[0.075, 0.72, 5, 10]} />
        <meshStandardMaterial color="#222333" roughness={0.58} />
      </mesh>
      <mesh ref={rightLeg} castShadow position={[0.16, 0.24, 0]}>
        <capsuleGeometry args={[0.075, 0.72, 5, 10]} />
        <meshStandardMaterial color="#222333" roughness={0.58} />
      </mesh>
      <mesh ref={aura} position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.82, 0.018, 8, 80]} />
        <meshBasicMaterial color={mode === "success" ? "#f7b15b" : "#ff233a"} transparent opacity={0.75} />
      </mesh>
      <mesh position={[0.58, 0.7, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.18, 1.4, 28, 1, true]} />
        <meshBasicMaterial color="#f7b15b" transparent opacity={mode === "idle" ? 0.12 : 0.25} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function RiftFloor({ mode }: { mode: CharacterMode }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * (mode === "success" ? 1.4 : 0.28);
    const material = ref.current.material as THREE.MeshBasicMaterial;
    material.opacity = 0.18 + Math.sin(clock.elapsedTime * 4) * 0.04;
  });

  return (
    <group position={[0, -0.98, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.2, 80]} />
        <meshBasicMaterial color="#150407" transparent opacity={0.65} />
      </mesh>
      <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 2.05, 96]} />
        <meshBasicMaterial color="#ff233a" transparent opacity={0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
