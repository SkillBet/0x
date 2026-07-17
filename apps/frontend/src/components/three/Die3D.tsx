"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

function DieMesh({ isRolling, result }: { isRolling: boolean; result: number | null }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const angularVelocity = useRef(new THREE.Vector3(0, 0, 0));

  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#1a1b24", metalness: 0.1, roughness: 0.8,
  }), []);

  const dotMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#00d4aa", emissive: "#00d4aa", emissiveIntensity: 0.5,
  }), []);

  const faceRotations: Record<number, [number, number, number]> = {
    1: [0, 0, 0], 2: [0, Math.PI / 2, 0], 3: [Math.PI / 2, 0, 0],
    4: [-Math.PI / 2, 0, 0], 5: [0, -Math.PI / 2, 0], 6: [Math.PI, 0, 0],
  };

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (isRolling) {
      angularVelocity.current.x += (Math.random() - 0.5) * 20 * delta;
      angularVelocity.current.y += (Math.random() - 0.5) * 20 * delta;
      angularVelocity.current.z += (Math.random() - 0.5) * 20 * delta;
      meshRef.current.rotation.x += angularVelocity.current.x * delta;
      meshRef.current.rotation.y += angularVelocity.current.y * delta;
      meshRef.current.rotation.z += angularVelocity.current.z * delta;
      meshRef.current.position.y = Math.abs(Math.sin(Date.now() * 0.01)) * 1.5 + 0.5;
    } else if (result && faceRotations[result]) {
      const [tx, ty, tz] = faceRotations[result];
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, tx, 0.08);
      meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, ty, 0.08);
      meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, tz, 0.08);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, 0, 0.1);
      angularVelocity.current.set(0, 0, 0);
    } else {
      meshRef.current.rotation.y += delta * 0.2;
      meshRef.current.position.y = Math.sin(Date.now() * 0.001) * 0.03;
    }
  });

  return (
    <group>
      <mesh ref={meshRef} material={material} castShadow>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
      </mesh>
      {[1, 2, 3, 4, 5, 6].map((face) => {
        const positions: Record<number, [number, number, number][]> = {
          1: [[0, 0.76, 0]],
          2: [[-0.3, 0, 0.76], [0.3, 0, 0.76]],
          3: [[-0.3, 0.3, 0.76], [0, 0, 0.76], [0.3, -0.3, 0.76]],
          4: [[-0.3, 0.3, -0.76], [0.3, 0.3, -0.76], [-0.3, -0.3, -0.76], [0.3, -0.3, -0.76]],
          5: [[0, 0, -0.76], [-0.3, 0.3, -0.76], [0.3, 0.3, -0.76], [-0.3, -0.3, -0.76], [0.3, -0.3, -0.76]],
          6: [[-0.3, 0.3, 0.76], [0.3, 0.3, 0.76], [-0.3, 0, 0.76], [0.3, 0, 0.76], [-0.3, -0.3, 0.76], [0.3, -0.3, 0.76]],
        };
        return positions[face]?.map((pos, i) => (
          <mesh key={`${face}-${i}`} position={pos} material={dotMaterial}>
            <sphereGeometry args={[0.08, 16, 16]} />
          </mesh>
        ));
      })}
    </group>
  );
}

export function Die3D({ isRolling = false, result = null }: { isRolling?: boolean; result?: number | null }) {
  return (
    <div className="w-full h-full min-h-[300px]">
      <Canvas camera={{ position: [0, 2, 4], fov: 45 }} shadows>
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
        <pointLight position={[-3, 3, -3]} intensity={0.5} color="#00d4aa" />
        <DieMesh isRolling={isRolling} result={result} />
        <ContactShadows position={[0, -0.8, 0]} opacity={0.4} scale={5} blur={2} />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
