import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import type { Equipment } from '../types';
import './Visualization3D.css';

interface VisualizationProps {
  selectedEquipment?: Equipment;
}

interface PhysicsBody {
  mesh: THREE.Mesh;
  body: CANNON.Body;
}

const Visualization3D: React.FC<VisualizationProps> = ({ selectedEquipment }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const worldRef = useRef<CANNON.World | null>(null);
  const bodiesRef = useRef<Map<string, PhysicsBody>>(new Map());
  const animationIdRef = useRef<number | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [draggedBody, setDraggedBody] = useState<CANNON.Body | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());

  const database = useSelector((state: RootState) => state.database);

  // Initialize Three.js scene and physics
  useEffect(() => {
    if (!containerRef.current || isInitialized) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // ===== THREE.JS SETUP =====
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a2e);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000);
    camera.position.set(0, 200, 400);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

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

    const pointLight = new THREE.PointLight(0x0084ff, 0.4);
    pointLight.position.set(-300, 300, 300);
    scene.add(pointLight);

    // ===== CANNON.JS PHYSICS SETUP =====
    const world = new CANNON.World();
    world.gravity.set(0, -9.82, 0);
    world.defaultContactMaterial.friction = 0.3;
    world.defaultContactMaterial.restitution = 0.3;
    worldRef.current = world;

    // Create floor body and mesh
    const floorShape = new CANNON.Plane();
    const floorBody = new CANNON.Body({ mass: 0 });
    floorBody.addShape(floorShape);
    floorBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(floorBody);

    const floorGeometry = new THREE.PlaneGeometry(2000, 2000);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a2a4a,
      metalness: 0.1,
      roughness: 0.8,
    });
    const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Grid helper
    const gridHelper = new THREE.GridHelper(2000, 40, 0x444466, 0x222244);
    gridHelper.position.y = 0.1;
    scene.add(gridHelper);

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

  // Create equipment meshes with physics
  const createEquipmentMesh = (equipment: Equipment, id: string, position: CANNON.Vec3): PhysicsBody => {
    const scene = sceneRef.current!;
    const world = worldRef.current!;

    const color = new THREE.Color(equipment.color || '#0084FF');
    let geometry: THREE.BufferGeometry;
    let shape: CANNON.Shape;
    let mass = 1;

    switch (equipment.type) {
      case 'beaker': {
        geometry = new THREE.CylinderGeometry(25, 30, 50, 32);
        shape = new CANNON.Cylinder(25, 30, 50, 32);
        mass = 0.5;
        break;
      }
      case 'flask': {
        geometry = new THREE.IcosahedronGeometry(30, 4);
        shape = new CANNON.Sphere(30);
        mass = 0.8;
        break;
      }
      case 'burette': {
        geometry = new THREE.CylinderGeometry(8, 8, 60, 16);
        shape = new CANNON.Cylinder(8, 8, 60, 16);
        mass = 0.3;
        break;
      }
      default: {
        geometry = new THREE.BoxGeometry(40, 60, 40);
        shape = new CANNON.Box(new CANNON.Vec3(20, 30, 20));
        mass = 1;
      }
    }

    // Create Three.js mesh
    const material = new THREE.MeshStandardMaterial({
      color: color,
      metalness: 0.4,
      roughness: 0.6,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(position as any);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    // Create Cannon.js body
    const body = new CANNON.Body({ mass });
    body.addShape(shape);
    body.position.copy(position);
    world.addBody(body);

    // Store reference for dragging
    (mesh as any).physicsBody = body;

    return { mesh, body };
  };

  // Add equipment to scene
  useEffect(() => {
    if (!isInitialized || !sceneRef.current) return;

    // Clear previous equipment
    bodiesRef.current.forEach(({ mesh }) => {
      sceneRef.current?.remove(mesh);
      worldRef.current?.removeBody(mesh.physicsBody);
    });
    bodiesRef.current.clear();

    // Add new equipment
    const equipment = Object.values((database.equipment as Record<string, Equipment>) || {});
    let xOffset = -150;

    equipment.slice(0, 6).forEach((item: Equipment, index: number) => {
      const x = xOffset + (index % 3) * 150;
      const z = Math.floor(index / 3) * 200;
      const y = 100;

      const position = new CANNON.Vec3(x, y, z);
      const physicsBody = createEquipmentMesh(item, item.id, position);

      bodiesRef.current.set(item.id, physicsBody);
    });
  }, [isInitialized, database.equipment]);

  // Mouse interactions
  useEffect(() => {
    if (!isInitialized || !containerRef.current) return;

    const onMouseDown = (event: MouseEvent) => {
      const rect = containerRef.current!.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current!);

      const meshes = Array.from(bodiesRef.current.values()).map(({ mesh }) => mesh);
      const intersects = raycasterRef.current.intersectObjects(meshes);

      if (intersects.length > 0) {
        const clicked = intersects[0].object as THREE.Mesh;
        const body = (clicked as any).physicsBody;
        if (body) {
          setDraggedBody(body);
          body.type = CANNON.Body.DYNAMIC;
        }
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      const rect = containerRef.current!.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      if (draggedBody) {
        raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current!);
        
        // Project to plane at object height
        const planeNormal = new THREE.Vector3(0, 0, 1);
        const plane = new THREE.Plane(planeNormal, -draggedBody.position.z);
        const point = new THREE.Vector3();
        raycasterRef.current.ray.intersectPlane(plane, point);

        // Apply force to drag
        const targetPos = new CANNON.Vec3(point.x, draggedBody.position.y, point.z);
        const diff = new CANNON.Vec3(
          targetPos.x - draggedBody.position.x,
          0,
          targetPos.z - draggedBody.position.z
        );

        draggedBody.velocity.x = diff.x * 5;
        draggedBody.velocity.z = diff.z * 5;
      }
    };

    const onMouseUp = () => {
      if (draggedBody) {
        draggedBody.type = CANNON.Body.DYNAMIC;
        setDraggedBody(null);
      }
    };

    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isInitialized, draggedBody]);

  // Animation loop
  useEffect(() => {
    if (!isInitialized || !sceneRef.current || !rendererRef.current || !worldRef.current) return;

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      // Step physics
      worldRef.current!.step(1 / 60);

      // Update mesh positions from physics
      bodiesRef.current.forEach(({ mesh, body }) => {
        mesh.position.copy(body.position as any);
        mesh.quaternion.copy(body.quaternion as any);
      });

      // Highlight selected equipment
      bodiesRef.current.forEach(({ mesh }) => {
        if ((mesh as any).physicsBody) {
          const isSelected = selectedEquipment?.id === (mesh as any).physicsBody.id;
          if (mesh.material instanceof THREE.MeshStandardMaterial) {
            mesh.material.emissive.setHex(isSelected ? 0x0084FF : 0x000000);
            mesh.material.emissiveIntensity = isSelected ? 0.3 : 0;
          }
        }
      });

      rendererRef.current!.render(sceneRef.current!, cameraRef.current!);
    };

    animate();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isInitialized, selectedEquipment]);

  return <div ref={containerRef} className="visualization-3d" />;
};

export default Visualization3D;
