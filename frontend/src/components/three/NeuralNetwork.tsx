import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Neural network node positions (sphere-distributed)
function generateNodes(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = radius * (0.4 + Math.random() * 0.6);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  return positions;
}

function NeuralParticles() {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => generateNodes(200, 3.5), []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.05;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.03) * 0.1;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#C7F58A"
        size={0.04}
        sizeAttenuation
        depthWrite={false}
        opacity={0.6}
      />
    </Points>
  );
}

function ConnectionLines() {
  const ref = useRef<THREE.LineSegments>(null!);

  const { geometry } = useMemo(() => {
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < 30; i++) {
      const theta = (i / 30) * Math.PI * 2;
      const r = 1.5 + Math.sin(i * 1.3) * 0.8;
      nodes.push(new THREE.Vector3(
        r * Math.cos(theta) + (Math.random() - 0.5),
        (Math.random() - 0.5) * 2,
        r * Math.sin(theta) + (Math.random() - 0.5)
      ));
    }

    const points: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 1.6) {
          points.push(nodes[i].x, nodes[i].y, nodes[i].z);
          points.push(nodes[j].x, nodes[j].y, nodes[j].z);
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    return { geometry, nodes };
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.04;
      ref.current.rotation.z = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <lineSegments ref={ref} geometry={geometry}>
      <lineBasicMaterial color="#88BDA7" transparent opacity={0.25} />
    </lineSegments>
  );
}

function NodeSpheres() {
  const ref = useRef<THREE.Group>(null!);
  const nodes = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const theta = (i / 18) * Math.PI * 2;
      const r = 1.2 + (i % 3) * 0.5;
      return {
        pos: new THREE.Vector3(
          r * Math.cos(theta),
          (Math.sin(i * 1.1) * 1.0),
          r * Math.sin(theta)
        ),
        size: 0.04 + Math.random() * 0.06,
        pulse: Math.random() * Math.PI * 2,
      };
    });
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.06;
      ref.current.children.forEach((child, i) => {
        const node = nodes[i];
        const scale = 1 + Math.sin(state.clock.elapsedTime * 1.5 + node.pulse) * 0.3;
        child.scale.setScalar(scale);
      });
    }
  });

  return (
    <group ref={ref}>
      {nodes.map((node, i) => (
        <mesh key={i} position={node.pos}>
          <sphereGeometry args={[node.size, 8, 8]} />
          <meshStandardMaterial
            color="#C7F58A"
            emissive="#C7F58A"
            emissiveIntensity={0.4}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function Scene() {
  const { camera } = useThree();

  useFrame((state) => {
    const mx = state.mouse.x * 0.3;
    const my = state.mouse.y * 0.2;
    camera.position.x += (mx - camera.position.x) * 0.03;
    camera.position.y += (my - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={0.5} color="#C7F58A" />
      <pointLight position={[-5, -3, -5]} intensity={0.3} color="#88BDA7" />
      <NeuralParticles />
      <ConnectionLines />
      <NodeSpheres />
    </>
  );
}

export default function NeuralNetwork() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
      style={{ width: '100%', height: '100%' }}
    >
      <Scene />
    </Canvas>
  );
}

