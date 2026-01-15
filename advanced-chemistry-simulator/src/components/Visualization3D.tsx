import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { Equipment } from '../types';
import PhysicsService from '../services/physicsService';
import InteractionService from '../services/interactionService';
import './Visualization3D.css';

interface VisualizationProps {
  selectedEquipment?: Equipment;
}

const Visualization3D: React.FC<VisualizationProps> = ({ selectedEquipment }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const equipmentMeshesRef = useRef<Map<string, THREE.Group>>(new Map());
  const animationIdRef = useRef<number | null>(null);
  const physicsServiceRef = useRef<PhysicsService | null>(null);
  const interactionServiceRef = useRef<InteractionService | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const database = useSelector((state: RootState) => state.database);

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current || isInitialized) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f5f5);
    scene.fog = new THREE.Fog(0xf5f5f5, 1000, 10000);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
    camera.position.set(0, 150, 300);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting setup
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(500, 500, 500);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.left = -1000;
    directionalLight.shadow.camera.right = 1000;
    directionalLight.shadow.camera.top = 1000;
    directionalLight.shadow.camera.bottom = -1000;
    directionalLight.shadow.camera.far = 2000;
    scene.add(directionalLight);

    // Point light (accent)
    const pointLight = new THREE.PointLight(0x0084ff, 0.5);
    pointLight.position.set(-300, 200, 300);
    scene.add(pointLight);

    // Ground plane
    const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xfafafa,
      metalness: 0.1,
      roughness: 0.8
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid helper
    const gridHelper = new THREE.GridHelper(2000, 20, 0xdddddd, 0xf0f0f0);
    gridHelper.position.y = 0.1;
    scene.add(gridHelper);

    // Initialize physics
    const physicsService = PhysicsService.getInstance();
    physicsServiceRef.current = physicsService;
    physicsService.createGround(2000, -50);

    // Initialize interaction
    const interactionService = InteractionService.getInstance();
    interactionServiceRef.current = interactionService;
    interactionService.initialize(scene, camera);

    setIsInitialized(true);

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isInitialized]);

  // Create 3D equipment models
  const createEquipmentMesh = (equipment: Equipment, id: string): THREE.Group => {
    const group = new THREE.Group();

    const color = new THREE.Color(equipment.color || '#0084FF');

    switch (equipment.type) {
      case 'beaker': {
        // Beaker body
        const geometry = new THREE.CylinderGeometry(30, 35, 60, 32);
        const material = new THREE.MeshStandardMaterial({
          color: color,
          transparent: true,
          opacity: 0.7,
          metalness: 0.3,
          roughness: 0.4,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        // Beaker rim
        const rimGeometry = new THREE.TorusGeometry(35, 3, 8, 32);
        const rimMaterial = new THREE.MeshStandardMaterial({
          color: color,
          metalness: 0.8,
          roughness: 0.2,
        });
        const rim = new THREE.Mesh(rimGeometry, rimMaterial);
        rim.position.y = 30;
        rim.castShadow = true;
        group.add(rim);
        break;
      }

      case 'flask': {
        // Flask body
        const geometry = new THREE.SphereGeometry(35, 32, 32);
        const material = new THREE.MeshStandardMaterial({
          color: color,
          transparent: true,
          opacity: 0.7,
          metalness: 0.3,
          roughness: 0.4,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.scale.y = 1.3;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);

        // Flask neck
        const neckGeometry = new THREE.CylinderGeometry(12, 15, 40, 32);
        const neckMesh = new THREE.Mesh(neckGeometry, material);
        neckMesh.position.y = 45;
        neckMesh.castShadow = true;
        group.add(neckMesh);
        break;
      }

      case 'condenser': {
        // Outer coil
        const coilGeometry = new THREE.TorusGeometry(40, 8, 16, 100);
        const coilMaterial = new THREE.MeshStandardMaterial({
          color: color,
          metalness: 0.7,
          roughness: 0.3,
        });
        const coil = new THREE.Mesh(coilGeometry, coilMaterial);
        coil.rotation.z = Math.PI / 4;
        coil.castShadow = true;
        group.add(coil);

        // Inner tube
        const tubeGeometry = new THREE.CylinderGeometry(10, 10, 120, 32);
        const tubeMaterial = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#00D4FF'),
          metalness: 0.6,
          roughness: 0.4,
        });
        const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
        tube.castShadow = true;
        group.add(tube);
        break;
      }

      case 'thermometer': {
        // Thermometer stem
        const stemGeometry = new THREE.CylinderGeometry(3, 3, 80, 16);
        const stemMaterial = new THREE.MeshStandardMaterial({
          color: 0xcccccc,
          metalness: 0.5,
          roughness: 0.5,
        });
        const stem = new THREE.Mesh(stemGeometry, stemMaterial);
        stem.castShadow = true;
        group.add(stem);

        // Thermometer bulb
        const bulbGeometry = new THREE.SphereGeometry(6, 32, 32);
        const bulbMaterial = new THREE.MeshStandardMaterial({
          color: 0xff3333,
          emissive: 0xff3333,
          emissiveIntensity: 0.3,
          metalness: 0.3,
          roughness: 0.4,
        });
        const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
        bulb.position.y = -40;
        bulb.castShadow = true;
        group.add(bulb);
        break;
      }

      default: {
        // Generic box
        const geometry = new THREE.BoxGeometry(40, 60, 40);
        const material = new THREE.MeshStandardMaterial({
          color: color,
          metalness: 0.4,
          roughness: 0.5,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
      }
    }

    // Equipment ID label
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 256;
    labelCanvas.height = 256;
    const ctx = labelCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(equipment.name, 128, 128);
    }
    const texture = new THREE.CanvasTexture(labelCanvas);
    const labelMaterial = new THREE.MeshBasicMaterial({ map: texture });
    const labelGeometry = new THREE.PlaneGeometry(60, 60);
    const label = new THREE.Mesh(labelGeometry, labelMaterial);
    label.position.y = 80;
    group.add(label);

    group.userData = { equipment, id };
    return group;
  };

  // Add equipment to scene
  useEffect(() => {
    if (!isInitialized || !sceneRef.current || !physicsServiceRef.current) return;

    // Clear previous equipment
    equipmentMeshesRef.current.forEach((mesh) => {
      sceneRef.current?.remove(mesh);
    });
    equipmentMeshesRef.current.clear();

    // Add new equipment
    const equipment = Object.values((database.equipment as Record<string, Equipment>) || {});
    let xOffset = -150;
    
    equipment.slice(0, 6).forEach((item: Equipment, index: number) => {
      const meshGroup = createEquipmentMesh(item, item.id);
      meshGroup.position.x = xOffset + (index % 3) * 150;
      meshGroup.position.z = Math.floor(index / 3) * 200;
      meshGroup.position.y = 50;
      
      sceneRef.current?.add(meshGroup);
      equipmentMeshesRef.current.set(item.id, meshGroup);

      // Create physics body
      const mass = 5; // kg
      const posX = meshGroup.position.x;
      const posY = meshGroup.position.y;
      const posZ = meshGroup.position.z;

      physicsServiceRef.current!.createEquipmentBody(
        item.id,
        'box',
        mass,
        new CANNON.Vec3(posX, posY, posZ),
        { x: 40, y: 60, z: 40 }
      );

      // Register for interaction
      interactionServiceRef.current?.registerEquipmentMesh(item.id, meshGroup);
    });
  }, [isInitialized, database.equipment]);

  // Animation loop
  useEffect(() => {
    if (!isInitialized || !sceneRef.current || !cameraRef.current || !rendererRef.current) return;

    let mouseX = 0;
    let mouseY = 0;

    const handleMouseDown = (event: MouseEvent) => {
      interactionServiceRef.current?.onMouseDown(event, containerRef.current!);
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouseX = (event.clientX - rect.left) / rect.width;
      mouseY = (event.clientY - rect.top) / rect.height;

      // Handle dragging
      interactionServiceRef.current?.onMouseMove(event, containerRef.current!);
    };

    const handleMouseUp = () => {
      interactionServiceRef.current?.onMouseUp();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      // Step physics simulation
      physicsServiceRef.current?.step();

      // Update equipment positions from physics
      equipmentMeshesRef.current.forEach((mesh, id) => {
        const physicsBody = physicsServiceRef.current?.getBody(id);
        if (physicsBody && !interactionServiceRef.current?.isDragging()) {
          physicsServiceRef.current?.updateMeshFromBody(mesh, physicsBody.body);
        }
      });

      // Rotate camera based on mouse position
      if (cameraRef.current && !interactionServiceRef.current?.isDragging()) {
        const targetX = mouseX * 2 - 1;
        const targetY = mouseY * 2 - 1;
        cameraRef.current.position.x += (targetX * 300 - cameraRef.current.position.x) * 0.02;
        cameraRef.current.position.z += (targetY * 300 - cameraRef.current.position.z) * 0.02;
        cameraRef.current.lookAt(0, 0, 0);
      }

      // Highlight selected equipment
      equipmentMeshesRef.current.forEach((mesh) => {
        const isSelected = selectedEquipment?.id === mesh.userData.id;
        mesh.children.forEach((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.emissive.setHex(isSelected ? 0x0084FF : 0x000000);
            child.material.emissiveIntensity = isSelected ? 0.5 : 0;
          }
        });
      });

      rendererRef.current?.render(sceneRef.current!, cameraRef.current!);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isInitialized, selectedEquipment]);

  return <div ref={containerRef} className="visualization-3d" />;
};

export default Visualization3D;
