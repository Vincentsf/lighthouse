"use client";

import { Canvas } from "@react-three/fiber";

function SoldierModel() {
  return (
    <group position={[0, 0.08, 0]} rotation={[0, 0.03, -0.04]}>
      <mesh position={[0, 1.1, -0.08]} castShadow>
        <boxGeometry args={[0.44, 0.9, 0.26]} />
        <meshStandardMaterial color="#9a3412" roughness={0.65} metalness={0.2} />
      </mesh>
      <mesh position={[0, 1.74, 0.01]} castShadow>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshStandardMaterial color="#f2c9a0" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.92, 0.02]} castShadow>
        <cylinderGeometry args={[0.24, 0.2, 0.22, 24]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0.08, 1.23, -0.22]} castShadow>
        <boxGeometry args={[0.3, 1, 0.05]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.82} />
      </mesh>
      <group position={[-0.3, 1.28, 0.03]} rotation={[0, 0.12, 0.82]}>
        <mesh position={[0, -0.27, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.06, 0.54, 14]} />
          <meshStandardMaterial color="#92400e" roughness={0.7} />
        </mesh>
      </group>
      <group position={[0.3, 1.28, 0.06]} rotation={[0, -0.18, -0.76]}>
        <mesh position={[0, -0.27, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.06, 0.54, 14]} />
          <meshStandardMaterial color="#92400e" roughness={0.7} />
        </mesh>
      </group>
      <mesh position={[-0.1, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.07, 0.76, 14]} />
        <meshStandardMaterial color="#78350f" roughness={0.72} />
      </mesh>
      <mesh position={[0.14, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.07, 0.76, 14]} />
        <meshStandardMaterial color="#78350f" roughness={0.72} />
      </mesh>
      <group position={[-0.36, 0.92, 0.4]} rotation={[0, -0.2, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.08, 28]} />
          <meshStandardMaterial color="#b45309" roughness={0.58} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.05]} castShadow>
          <sphereGeometry args={[0.06, 14, 14]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>
      <group position={[0.38, 1.14, 0.18]} rotation={[0, 0, 0.08]}>
        <mesh position={[0, -0.48, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 1.7, 10]} />
          <meshStandardMaterial color="#a16207" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.41, 0]} castShadow>
          <coneGeometry args={[0.08, 0.18, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.62} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

export default function LoginSoldier3D() {
  return (
    <div className="login-soldier-3d" aria-hidden>
      <Canvas camera={{ position: [0, 1.35, 3.4], fov: 38 }} shadows dpr={[1, 1.5]}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[2.8, 4.2, 2.6]} intensity={1.1} castShadow />
        <pointLight position={[-2, 1.8, 2]} intensity={0.35} />
        <SoldierModel />
      </Canvas>
    </div>
  );
}
