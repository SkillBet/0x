"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

function CoinMesh({ isFlipping, result }: { isFlipping: boolean; result: "heads" | "tails" | null }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const velocity = useRef(0);
  const rotation = useRef(0);
  const targetRotation = useRef(0);

  const geometry = useMemo(() => new THREE.CylinderGeometry(1.2, 1.2, 0.12, 64), []);

  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#d4af37", metalness: 0.9, roughness: 0.15, envMapIntensity: 1.2,
  }), []);

  const edgeMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#b8941f", metalness: 0.95, roughness: 0.1,
  }), []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (isFlipping) {
      velocity.current += 15 * delta;
      rotation.current += velocity.current;
      meshRef.current.rotation.x = rotation.current;
      meshRef.current.position.y = Math.sin(rotation.current * 0.5) * 0.5 + 0.5;
    } else if (result) {
      const target = result === "heads" ? 0 : Math.PI;
      targetRotation.current = target;
      rotation.current = THREE.MathUtils.lerp(rotation.current, targetRotation.current, 0.1);
      meshRef.current.rotation.x = rotation.current;
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, 0, 0.1);
      velocity.current = 0;
    } else {
      meshRef.current.rotation.y += delta * 0.3;
      meshRef.current.position.y = Math.sin(Date.now() * 0.001) * 0.05;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} material={[edgeMaterial, material, material]} castShadow>
      <mesh position={[0, 0.061, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1, 64]} />
        <meshStandardMaterial color="#c9a227" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.061, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1, 64]} />
        <meshStandardMaterial color="#c9a227" metalness={0.8} roughness={0.2} />
      </mesh>
    </mesh>
  );
}

export function Coin3D({ isFlipping = false, result = null }: { isFlipping?: boolean; result?: "heads" | "tails" | null }) {
  return (
    <div className="w-full h-full min-h-[300px]">
      <Canvas camera={{ position: [0, 2, 4], fov: 45 }} shadows>
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
        <pointLight position={[-3, 3, -3]} intensity={0.5} color="#00d4aa" />
        <CoinMesh isFlipping={isFlipping} result={result} />
        <ContactShadows position={[0, -0.5, 0]} opacity={0.4} scale={5} blur={2} />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
