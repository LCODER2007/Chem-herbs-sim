import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import PhysicsService from './physicsService';

export interface DragState {
  isDragging: boolean;
  draggedBodyId: string | null;
  constraintId: string | null;
  dragPlane: THREE.Plane;
  dragPoint: THREE.Vector3;
}

export class InteractionService {
  private static instance: InteractionService;
  private physicsService: PhysicsService;
  private dragState: DragState = {
    isDragging: false,
    draggedBodyId: null,
    constraintId: null,
    dragPlane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
    dragPoint: new THREE.Vector3(),
  };

  private raycaster: THREE.Raycaster = new THREE.Raycaster();
  private mouse: THREE.Vector2 = new THREE.Vector2();
  private camera: THREE.Camera | null = null;
  private scene: THREE.Scene | null = null;
  private equipmentMeshes: Map<string, THREE.Object3D> = new Map();

  private constructor() {
    this.physicsService = PhysicsService.getInstance();
  }

  static getInstance(): InteractionService {
    if (!InteractionService.instance) {
      InteractionService.instance = new InteractionService();
    }
    return InteractionService.instance;
  }

  /**
   * Initialize interaction service with scene and camera
   */
  initialize(scene: THREE.Scene, camera: THREE.Camera): void {
    this.scene = scene;
    this.camera = camera;
  }

  /**
   * Register equipment mesh for interaction
   */
  registerEquipmentMesh(id: string, mesh: THREE.Object3D): void {
    this.equipmentMeshes.set(id, mesh);
  }

  /**
   * Unregister equipment mesh
   */
  unregisterEquipmentMesh(id: string): void {
    this.equipmentMeshes.delete(id);
  }

  /**
   * Handle mouse down - start dragging
   */
  onMouseDown(event: MouseEvent, container: HTMLElement): void {
    if (!this.camera || !this.scene) return;

    // Update mouse position
    const rect = container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // Cast ray
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // Check intersections with equipment meshes
    const intersectables = Array.from(this.equipmentMeshes.values());
    const intersects = this.raycaster.intersectObjects(intersectables);

    if (intersects.length > 0) {
      const intersection = intersects[0];
      const meshId = Array.from(this.equipmentMeshes.entries()).find(
        ([_, mesh]) => mesh === intersection.object || mesh.children.includes(intersection.object)
      )?.[0];

      if (meshId) {
        // Start dragging
        this.dragState.isDragging = true;
        this.dragState.draggedBodyId = meshId;
        this.dragState.dragPoint.copy(intersection.point);

        // Create constraint for dragging
        const bodyId = meshId;
        const constraintId = this.physicsService.createPointConstraint(
          bodyId,
          new CANNON.Vec3(
            intersection.point.x,
            intersection.point.y,
            intersection.point.z
          ),
          `drag_${bodyId}`
        );

        this.dragState.constraintId = constraintId;

        // Update drag plane for consistency
        this.dragState.dragPlane.setFromNormalAndCoplanarPoint(
          this.camera.position
            .clone()
            .sub(intersection.point)
            .normalize(),
          intersection.point
        );

        // Visual feedback - highlight dragged object
        const mesh = this.equipmentMeshes.get(meshId);
        if (mesh && mesh.children.length > 0) {
          mesh.children.forEach((child) => {
            if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
              child.material.emissiveIntensity = 0.7;
            }
          });
        }
      }
    }
  }

  /**
   * Handle mouse move - update drag position
   */
  onMouseMove(event: MouseEvent, container: HTMLElement): void {
    if (!this.camera || !this.dragState.isDragging) return;

    const rect = container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersectionPoint = new THREE.Vector3();
    this.raycaster.ray.intersectPlane(this.dragState.dragPlane, intersectionPoint);

    // Update constraint target
    if (this.dragState.constraintId) {
      this.physicsService.updateConstraintTarget(
        this.dragState.constraintId,
        new CANNON.Vec3(intersectionPoint.x, intersectionPoint.y, intersectionPoint.z)
      );
    }

    this.dragState.dragPoint.copy(intersectionPoint);
  }

  /**
   * Handle mouse up - stop dragging
   */
  onMouseUp(): void {
    if (this.dragState.isDragging && this.dragState.draggedBodyId) {
      // Remove constraint
      if (this.dragState.constraintId) {
        this.physicsService.removeConstraint(this.dragState.constraintId);
      }

      // Remove visual feedback
      const mesh = this.equipmentMeshes.get(this.dragState.draggedBodyId);
      if (mesh && mesh.children.length > 0) {
        mesh.children.forEach((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.emissiveIntensity = 0;
          }
        });
      }

      // Apply some velocity based on drag direction (optional)
      const physicsBody = this.physicsService.getBody(this.dragState.draggedBodyId);
      if (physicsBody) {
        // Bodies will continue with their current velocity
      }
    }

    this.dragState.isDragging = false;
    this.dragState.draggedBodyId = null;
    this.dragState.constraintId = null;
  }

  /**
   * Get current drag state
   */
  getDragState(): DragState {
    return this.dragState;
  }

  /**
   * Check if currently dragging
   */
  isDragging(): boolean {
    return this.dragState.isDragging;
  }

  /**
   * Get dragged body ID
   */
  getDraggedBodyId(): string | null {
    return this.dragState.draggedBodyId;
  }

  /**
   * Clear all registered meshes
   */
  clear(): void {
    this.equipmentMeshes.clear();
  }
}

export default InteractionService;
