import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Chemical } from '../types';
import './MolecularViewer.css';

interface MolecularViewerProps {
  chemical?: Chemical;
  width?: number;
  height?: number;
}

const MolecularViewer: React.FC<MolecularViewerProps> = ({ 
  chemical, 
  width = 400, 
  height = 400 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const moleculeRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current || isInitialized) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
    camera.position.z = 150;
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7);
    directionalLight.position.set(100, 100, 100);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x0084ff, 0.5);
    pointLight.position.set(-100, -100, 100);
    scene.add(pointLight);

    setIsInitialized(true);

    return () => {
      renderer.dispose();
    };
  }, [isInitialized, width, height]);

  // Create molecule visualization
  const createMolecule = (chem: Chemical): THREE.Group => {
    const group = new THREE.Group();

    // Define common atoms and their properties
    const atomTypes: { [key: string]: { color: number; size: number } } = {
      H: { color: 0xffffff, size: 10 },
      C: { color: 0x333333, size: 15 },
      N: { color: 0x3050f8, size: 14 },
      O: { color: 0xff0000, size: 14 },
      S: { color: 0xffff30, size: 14 },
      P: { color: 0xff8000, size: 14 },
      Cl: { color: 0x1ff01f, size: 14 },
      Br: { color: 0xa62929, size: 15 },
      F: { color: 0x90e050, size: 12 },
    };

    // Parse chemical formula to determine structure
    const formula = chem.name;
    const atoms = parseFormula(formula);

    // Create atom spheres
    let offsetX = 0;
    atoms.forEach((atom, index) => {
      const atomData = atomTypes[atom] || { color: 0x888888, size: 12 };
      const geometry = new THREE.IcosahedronGeometry(atomData.size / 10, 2);
      const material = new THREE.MeshStandardMaterial({
        color: atomData.color,
        metalness: 0.3,
        roughness: 0.6,
        emissive: atomData.color,
        emissiveIntensity: 0.1,
      });
      const sphere = new THREE.Mesh(geometry, material);
      
      // Position atoms in a circular arrangement
      const angle = (index / atoms.length) * Math.PI * 2;
      sphere.position.x = Math.cos(angle) * 50 + offsetX;
      sphere.position.y = Math.sin(angle) * 50;
      sphere.position.z = Math.cos(angle) * 30;
      
      group.add(sphere);
    });

    // Create bonds (simplified)
    if (atoms.length > 1) {
      const bondMaterial = new THREE.LineBasicMaterial({ color: 0xcccccc });
      for (let i = 0; i < atoms.length - 1; i++) {
        const points = [
          group.children[i].position,
          group.children[i + 1].position,
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, bondMaterial);
        group.add(line);
      }
    }

    return group;
  };

  // Parse chemical formula
  const parseFormula = (formula: string): string[] => {
    const atoms: string[] = [];
    // Simple extraction of element symbols
    const regex = /([A-Z][a-z]?)(\d*)/g;
    let match;
    while ((match = regex.exec(formula)) !== null) {
      const element = match[1];
      const count = parseInt(match[2] || '1', 10);
      for (let i = 0; i < count; i++) {
        atoms.push(element);
      }
    }
    return atoms;
  };

  // Update molecule when chemical changes
  useEffect(() => {
    if (!isInitialized || !sceneRef.current) return;

    if (moleculeRef.current) {
      sceneRef.current.remove(moleculeRef.current);
    }

    if (chemical) {
      const molecule = createMolecule(chemical);
      moleculeRef.current = molecule;
      sceneRef.current.add(molecule);
    }
  }, [chemical, isInitialized]);

  // Animation loop
  useEffect(() => {
    if (!isInitialized || !sceneRef.current || !cameraRef.current || !rendererRef.current) return;

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      // Rotate molecule
      if (moleculeRef.current) {
        moleculeRef.current.rotation.x += 0.003;
        moleculeRef.current.rotation.y += 0.005;
        moleculeRef.current.rotation.z += 0.002;
      }

      rendererRef.current?.render(sceneRef.current!, cameraRef.current!);
    };

    animate();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isInitialized]);

  return (
    <div 
      ref={containerRef} 
      className="molecular-viewer"
      style={{ width: `${width}px`, height: `${height}px` }}
    />
  );
};

export default MolecularViewer;
