"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Environment } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";

interface ArenaCanvasProps {
  agentAName: string;
  agentBName: string;
  battleActive: boolean;
}

export default function ArenaCanvas({ agentAName, agentBName, battleActive }: ArenaCanvasProps) {
  return (
    <Canvas camera={{ position: [0, 8, 12], fov: 50 }}>
      <color attach="background" args={["#050508"]} />

      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} color="#818cf8" />
      <pointLight position={[-5, 5, -5]} intensity={0.4} color="#ef4444" />
      <pointLight position={[5, 5, -5]} intensity={0.4} color="#3b82f6" />

      {/* Arena Platform */}
      <ArenaPlatform />

      {/* Agent A (left/red) */}
      <AgentAvatar
        position={[-3, 1, 0]}
        color="#ef4444"
        name={agentAName}
        battleActive={battleActive}
      />

      {/* Agent B (right/blue) */}
      <AgentAvatar
        position={[3, 1, 0]}
        color="#3b82f6"
        name={agentBName}
        battleActive={battleActive}
      />

      {/* Particles */}
      {battleActive && <BattleParticles />}

      <OrbitControls
        enablePan={false}
        maxPolarAngle={Math.PI / 2.2}
        minDistance={8}
        maxDistance={20}
      />
    </Canvas>
  );
}

function ArenaPlatform() {
  return (
    <group>
      {/* Main platform */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[6, 6.5, 0.3, 32]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Glowing ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
        <torusGeometry args={[6, 0.05, 16, 64]} />
        <meshStandardMaterial color="#6366f1" emissive="#6366f1" emissiveIntensity={2} />
      </mesh>

      {/* Grid lines */}
      <gridHelper args={[12, 12, "#1e1e2e", "#1e1e2e"]} position={[0, 0.2, 0]} />
    </group>
  );
}

interface AgentAvatarProps {
  position: [number, number, number];
  color: string;
  name: string;
  battleActive: boolean;
}

function AgentAvatar({ position, color, name, battleActive }: AgentAvatarProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.15;

      // Rotate slowly
      meshRef.current.rotation.y += 0.005;

      // Pulse when battle active
      if (battleActive) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.05;
        meshRef.current.scale.setScalar(scale);
      }
    }
  });

  return (
    <group position={position}>
      {/* Agent body */}
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <octahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial
          color={hovered ? "#ffffff" : color}
          emissive={color}
          emissiveIntensity={hovered ? 1 : 0.5}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>

      {/* Agent name */}
      <Text
        position={[0, 2, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {name}
      </Text>

      {/* Ground glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -position[1] + 0.2, 0]}>
        <circleGeometry args={[1, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.3}
        />
      </mesh>
    </group>
  );
}

function BattleParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const count = 50;

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 1] = Math.random() * 5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.001;
      const positions = particlesRef.current.geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        const y = positions.getY(i);
        positions.setY(i, y > 5 ? 0 : y + 0.01);
      }
      positions.needsUpdate = true;
    }
  });

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#6366f1"
        size={0.05}
        transparent
        opacity={0.6}
      />
    </points>
  );
}
