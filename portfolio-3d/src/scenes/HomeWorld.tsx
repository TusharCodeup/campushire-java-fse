import { Html, Text } from "@react-three/drei";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type HomeWorldProps = {
  stage: number;
  setStage: (stage: number) => void;
};

const stageAngles = [1, 2, 3, 4];

function normalizeAngle(value: number) {
  const circle = Math.PI * 2;
  return ((value % circle) + circle) % circle;
}

function stageFromRotation(rotation: number) {
  const quarter = Math.round(normalizeAngle(rotation) / (Math.PI / 2)) % 4;
  return stageAngles[quarter];
}

export default function HomeWorld({ stage, setStage }: HomeWorldProps) {
  return (
    <>
      <color attach="background" args={["#050303"]} />
      <fog attach="fog" args={["#080305", 8, 28]} />
      <ambientLight intensity={0.28} />
      <hemisphereLight args={["#4c1720", "#050503", 1.5]} />
      <directionalLight position={[5, 8, 4]} intensity={1.8} castShadow />
      <pointLight position={[0, 3, 4]} color="#ff233a" intensity={5.5} distance={18} />
      <pointLight position={[-5, 2, -4]} color="#f7b15b" intensity={2.4} distance={12} />

      <SkyAsh />
      <RiftBird />
      <OrbitingBike activeStage={stage} />
      <RotatingIsland setStage={setStage} />
    </>
  );
}

function RotatingIsland({ setStage }: { setStage: (stage: number) => void }) {
  const islandRef = useRef<THREE.Group>(null);
  const lastStage = useRef(1);
  const drag = useRef({ active: false, lastX: 0 });
  const spinSpeed = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const handleUp = () => {
      drag.current.active = false;
      setIsDragging(false);
    };
    const handleMove = (event: PointerEvent) => {
      if (!drag.current.active || !islandRef.current) return;
      const delta = (event.clientX - drag.current.lastX) / window.innerWidth;
      islandRef.current.rotation.y += delta * Math.PI * 2.1;
      spinSpeed.current = delta * 0.28;
      drag.current.lastX = event.clientX;
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") spinSpeed.current = 0.028;
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") spinSpeed.current = -0.028;
    };

    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!islandRef.current) return;
    islandRef.current.rotation.y += spinSpeed.current;
    spinSpeed.current *= drag.current.active ? 0.98 : 0.935;
    if (Math.abs(spinSpeed.current) < 0.0005) spinSpeed.current = 0;
    islandRef.current.position.y = Math.sin(clock.elapsedTime * 0.85) * 0.08;

    const nextStage = stageFromRotation(islandRef.current.rotation.y);
    if (nextStage !== lastStage.current) {
      lastStage.current = nextStage;
      setStage(nextStage);
    }

    islandRef.current.children.forEach((child) => {
      if (child.userData.floaty) {
        child.position.y = child.userData.baseY + Math.sin(clock.elapsedTime * 1.8 + child.userData.phase) * 0.08;
      }
    });
  });

  const pointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    drag.current.active = true;
    drag.current.lastX = event.clientX;
    setIsDragging(true);
  };

  return (
    <group ref={islandRef} onPointerDown={pointerDown} scale={isDragging ? 1.03 : 1}>
      <IslandBase />
      <AlphabetWall />
      <RedGate />
      <ArcadeLab />
      <RadioTower />
      <ShadowWatcher />
      <RiftKid />
      <Hotspot position={[0, 1.22, 4.65]} label="Gate" />
      <Hotspot position={[4.7, 1.15, 0]} label="Skills" />
      <Hotspot position={[0, 1.15, -4.7]} label="Projects" />
      <Hotspot position={[-4.7, 1.15, 0]} label="Contact" />
    </group>
  );
}

function IslandBase() {
  return (
    <group>
      <mesh receiveShadow castShadow position={[0, -0.18, 0]}>
        <cylinderGeometry args={[5.3, 4.65, 0.7, 72]} />
        <meshStandardMaterial color="#15130d" roughness={0.82} metalness={0.05} />
      </mesh>
      <mesh receiveShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[5.05, 5.15, 0.18, 72]} />
        <meshStandardMaterial color="#111a11" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, -1.58, 0]}>
        <coneGeometry args={[4.5, 2.7, 72]} />
        <meshStandardMaterial color="#23100d" roughness={0.95} />
      </mesh>
      <mesh position={[0, -3.1, 0]}>
        <coneGeometry args={[1.15, 1.6, 36]} />
        <meshStandardMaterial color="#0b0504" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.2, 5.1, 96]} />
        <meshBasicMaterial color="#ff233a" transparent opacity={0.08} side={THREE.DoubleSide} />
      </mesh>
      {[
        [-3.2, 0.55, -1.8],
        [-2.6, 0.55, 2.1],
        [2.9, 0.55, -2.3],
        [3.3, 0.55, 2.2],
        [0.9, 0.55, -3.6],
        [-0.8, 0.55, 3.7],
        [-4.1, 0.55, 0.8],
        [4.0, 0.55, -0.7]
      ].map((position, index) => (
        <Tree key={index} position={position as [number, number, number]} index={index} />
      ))}
      {Array.from({ length: 14 }).map((_, index) => {
        const angle = (index / 14) * Math.PI * 2;
        const radius = 4.8 + Math.sin(index) * 0.15;
        return (
          <mesh key={index} position={[Math.cos(angle) * radius, 0.52, Math.sin(angle) * radius]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshBasicMaterial color={index % 3 === 0 ? "#ff233a" : "#f7b15b"} />
          </mesh>
        );
      })}
    </group>
  );
}

function Tree({ position, index }: { position: [number, number, number]; index: number }) {
  return (
    <group position={position} rotation={[0, index * 0.4, 0]}>
      <mesh castShadow position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.78, 8]} />
        <meshStandardMaterial color="#180d08" roughness={0.95} />
      </mesh>
      <mesh castShadow position={[0, 0.96, 0]}>
        <coneGeometry args={[0.42, 1.0, 8]} />
        <meshStandardMaterial color="#07100a" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 1.32, 0]}>
        <coneGeometry args={[0.32, 0.72, 8]} />
        <meshStandardMaterial color="#0d1710" roughness={0.9} />
      </mesh>
    </group>
  );
}

function AlphabetWall() {
  const bulbs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  return (
    <group position={[4.22, 0.82, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh castShadow>
        <boxGeometry args={[2.6, 1.4, 0.12]} />
        <meshStandardMaterial color="#140d0b" roughness={0.82} />
      </mesh>
      <Text position={[0, 0.85, 0.08]} fontSize={0.16} color="#f7d7b2" anchorX="center">
        SIGNAL WALL
      </Text>
      {bulbs.map((letter, index) => {
        const x = -1.12 + (index % 9) * 0.28;
        const y = 0.42 - Math.floor(index / 9) * 0.33;
        const color = ["#ff233a", "#f7b15b", "#78ff9d", "#6fc7ff"][index % 4];
        return (
          <group key={letter} position={[x, y, 0.1]}>
            <mesh>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshBasicMaterial color={color} />
            </mesh>
            <Text position={[0, -0.1, 0]} fontSize={0.06} color="#ead9ca" anchorX="center">
              {letter}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

function RedGate() {
  return (
    <group position={[0, 1.05, 4.38]} rotation={[0, 0, 0]}>
      <mesh>
        <torusGeometry args={[0.95, 0.045, 16, 72]} />
        <meshStandardMaterial color="#ff233a" emissive="#ff233a" emissiveIntensity={2.2} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.88, 72]} />
        <meshBasicMaterial color="#ff233a" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[1.16, 0.015, 10, 64]} />
        <meshBasicMaterial color="#f7b15b" transparent opacity={0.75} />
      </mesh>
    </group>
  );
}

function ArcadeLab() {
  return (
    <group position={[0, 0.76, -4.1]} rotation={[0, Math.PI, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.82, 1.22, 0.52]} />
        <meshStandardMaterial color="#161216" roughness={0.64} />
      </mesh>
      <mesh position={[0, 0.18, -0.27]}>
        <boxGeometry args={[0.62, 0.35, 0.03]} />
        <meshBasicMaterial color="#ff233a" />
      </mesh>
      <mesh position={[-0.19, -0.29, -0.29]}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial color="#f7b15b" />
      </mesh>
      <Text position={[0, 0.64, -0.29]} rotation={[0, Math.PI, 0]} fontSize={0.12} color="#ead9ca" anchorX="center">
        ML LAB
      </Text>
    </group>
  );
}

function RadioTower() {
  return (
    <group position={[-4.25, 0.62, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.045, 0.075, 1.45, 8]} />
        <meshStandardMaterial color="#2f2924" metalness={0.4} roughness={0.52} />
      </mesh>
      <mesh position={[0, 1.48, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#ff233a" />
      </mesh>
      <mesh position={[0.28, 0.9, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.7, 8]} />
        <meshStandardMaterial color="#f7b15b" emissive="#8f0614" emissiveIntensity={0.8} />
      </mesh>
      <Text position={[0, 1.75, 0]} fontSize={0.12} color="#f7b15b" anchorX="center">
        SOS
      </Text>
    </group>
  );
}

function ShadowWatcher() {
  return (
    <group position={[-2.35, 0.75, -2.2]} rotation={[0, 0.6, 0]}>
      <mesh position={[0, 0.78, 0]}>
        <capsuleGeometry args={[0.18, 0.9, 4, 10]} />
        <meshStandardMaterial color="#030303" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.44, 0]}>
        <sphereGeometry args={[0.24, 16, 16]} />
        <meshStandardMaterial color="#030303" roughness={0.9} />
      </mesh>
      <mesh position={[0.07, 1.48, 0.2]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color="#ff233a" />
      </mesh>
      {[0, 1, 2, 3].map((item) => (
        <mesh key={item} position={[0, 1.22, 0]} rotation={[0.6 + item * 0.3, item * 1.4, 0.3]}>
          <cylinderGeometry args={[0.025, 0.01, 1.2, 6]} />
          <meshStandardMaterial color="#0b0505" emissive="#3d0508" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function RiftKid() {
  const ref = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Mesh>(null);
  const rightArm = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) {
      ref.current.position.y = 0.94 + Math.sin(t * 2) * 0.035;
      ref.current.rotation.y = Math.sin(t * 0.8) * 0.08;
    }
    if (leftArm.current) leftArm.current.rotation.x = Math.sin(t * 2.5) * 0.18;
    if (rightArm.current) rightArm.current.rotation.x = -0.55 + Math.sin(t * 3) * 0.12;
  });

  return (
    <group ref={ref} position={[0, 0.94, 1.18]} rotation={[0, Math.PI, 0]} scale={0.82}>
      <mesh castShadow position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.25, 24, 24]} />
        <meshStandardMaterial color="#f1c69b" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.9, -0.02]}>
        <sphereGeometry args={[0.27, 16, 16]} />
        <meshStandardMaterial color="#241411" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 0.24, 0]}>
        <boxGeometry args={[0.48, 0.72, 0.24]} />
        <meshStandardMaterial color="#b70818" roughness={0.52} />
      </mesh>
      <mesh castShadow position={[0, 0.25, -0.13]}>
        <boxGeometry args={[0.36, 0.56, 0.05]} />
        <meshStandardMaterial color="#f4e4d0" roughness={0.6} />
      </mesh>
      <mesh ref={leftArm} castShadow position={[-0.34, 0.32, 0]} rotation={[0.1, 0, 0.2]}>
        <capsuleGeometry args={[0.055, 0.54, 5, 10]} />
        <meshStandardMaterial color="#b70818" roughness={0.6} />
      </mesh>
      <mesh ref={rightArm} castShadow position={[0.36, 0.3, 0.04]} rotation={[-0.55, 0.1, -0.15]}>
        <capsuleGeometry args={[0.055, 0.58, 5, 10]} />
        <meshStandardMaterial color="#b70818" roughness={0.6} />
      </mesh>
      <mesh position={[0.43, 0.05, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.9, 24, 1, true]} />
        <meshBasicMaterial color="#f7b15b" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow position={[-0.12, -0.32, 0]}>
        <capsuleGeometry args={[0.06, 0.54, 5, 10]} />
        <meshStandardMaterial color="#25202d" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0.12, -0.32, 0]}>
        <capsuleGeometry args={[0.06, 0.54, 5, 10]} />
        <meshStandardMaterial color="#25202d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.012, 8, 64]} />
        <meshBasicMaterial color="#ff233a" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Hotspot({ position, label }: { position: [number, number, number]; label: string }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 3) * 0.13;
    ref.current.scale.setScalar(pulse);
  });

  return (
    <group ref={ref} position={position}>
      <mesh>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshBasicMaterial color="#ff233a" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 0.24, 32]} />
        <meshBasicMaterial color="#f7b15b" transparent opacity={0.82} side={THREE.DoubleSide} />
      </mesh>
      <Html center distanceFactor={8} position={[0, 0.34, 0]} className="hotspot-label">
        {label}
      </Html>
    </group>
  );
}

function SkyAsh() {
  const particles = useMemo(() => {
    const positions = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 1] = Math.random() * 18 - 5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    return positions;
  }, []);
  const ref = useRef<THREE.Points>(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.018;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={particles.length / 3} array={particles} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#ff8790" size={0.035} transparent opacity={0.72} depthWrite={false} />
    </points>
  );
}

function RiftBird() {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime * 0.45;
    if (!ref.current) return;
    ref.current.position.set(Math.sin(t) * 7, 3.2 + Math.sin(t * 3) * 0.45, -2 + Math.cos(t) * 4);
    ref.current.rotation.y = Math.sin(t) > 0 ? -Math.PI / 2 : Math.PI / 2;
    ref.current.lookAt(camera.position.x, ref.current.position.y, camera.position.z);
  });

  return (
    <group ref={ref} scale={0.55}>
      <mesh>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color="#070707" />
      </mesh>
      <mesh position={[-0.28, 0, 0]} rotation={[0, 0, 0.5]}>
        <coneGeometry args={[0.12, 0.72, 3]} />
        <meshStandardMaterial color="#080303" emissive="#2b0205" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0.28, 0, 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.12, 0.72, 3]} />
        <meshStandardMaterial color="#080303" emissive="#2b0205" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function OrbitingBike({ activeStage }: { activeStage: number }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.55 + activeStage * 0.35;
    ref.current.position.set(Math.cos(t) * 5.6, 1.65 + Math.sin(t * 2) * 0.14, Math.sin(t) * 5.6);
    ref.current.rotation.y = -t + Math.PI / 2;
  });

  return (
    <group ref={ref} scale={0.38}>
      <mesh position={[-0.7, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.035, 10, 32]} />
        <meshStandardMaterial color="#111" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[0.7, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.035, 10, 32]} />
        <meshStandardMaterial color="#111" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 1.1, 8]} />
        <meshStandardMaterial color="#ff233a" emissive="#5c0610" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.48, 0.48, 0]} rotation={[0, 0, Math.PI / 2.6]}>
        <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
        <meshStandardMaterial color="#ead9ca" />
      </mesh>
      <mesh position={[0.2, 0.68, 0]}>
        <boxGeometry args={[0.34, 0.06, 0.18]} />
        <meshStandardMaterial color="#0c0c0c" />
      </mesh>
    </group>
  );
}
