import * as CANNON from 'cannon-es';
import type * as THREE from 'three';

export interface PhysicsBody {
  id: string;
  body: CANNON.Body;
  mesh?: THREE.Object3D;
}

export class PhysicsService {
  private static instance: PhysicsService;
  private world: CANNON.World;
  private bodies: Map<string, PhysicsBody> = new Map();
  private constraints: Map<string, CANNON.Constraint> = new Map();
  private gravity: number = -9.82;
  private timeStep: number = 1 / 60;

  private constructor() {
    this.world = new CANNON.World();
    this.world.gravity.set(0, this.gravity, 0);
    this.world.defaultContactMaterial.friction = 0.4;
    this.world.defaultContactMaterial.restitution = 0.3;
  }

  static getInstance(): PhysicsService {
    if (!PhysicsService.instance) {
      PhysicsService.instance = new PhysicsService();
    }
    return PhysicsService.instance;
  }

  getWorld(): CANNON.World {
    return this.world;
  }

  /**
   * Create a physics body for equipment
   */
  createEquipmentBody(
    id: string,
    shape: 'sphere' | 'box' | 'cylinder',
    mass: number = 5,
    position: CANNON.Vec3 = new CANNON.Vec3(0, 0, 0),
    dimensions: { x?: number; y?: number; z?: number; radius?: number } = {}
  ): PhysicsBody {
    let cannonShape: CANNON.Shape;

    switch (shape) {
      case 'sphere':
        cannonShape = new CANNON.Sphere(dimensions.radius || 20);
        break;
      case 'cylinder':
        cannonShape = new CANNON.Cylinder(
          dimensions.radius || 20,
          dimensions.radius || 20,
          dimensions.y || 60,
          16
        );
        break;
      case 'box':
      default:
        cannonShape = new CANNON.Box(
          new CANNON.Vec3(
            (dimensions.x || 40) / 2,
            (dimensions.y || 60) / 2,
            (dimensions.z || 40) / 2
          )
        );
    }

    const body = new CANNON.Body({
      mass,
      shape: cannonShape,
      linearDamping: 0.3,
      angularDamping: 0.3,
    } as any);

    body.position.copy(position);
    this.world.addBody(body);

    const physicsBody: PhysicsBody = { id, body };
    this.bodies.set(id, physicsBody);

    return physicsBody;
  }

  /**
   * Create ground plane for collision
   */
  createGround(size: number = 2000, yPosition: number = -50): void {
    const groundShape = new CANNON.Box(
      new CANNON.Vec3(size / 2, 10, size / 2)
    );
    const groundBody = new CANNON.Body({ mass: 0, shape: groundShape });
    groundBody.position.y = yPosition;
    this.world.addBody(groundBody);
    this.bodies.set('ground', { id: 'ground', body: groundBody });
  }

  /**
   * Get physics body by ID
   */
  getBody(id: string): PhysicsBody | undefined {
    return this.bodies.get(id);
  }

  /**
   * Update mesh position from physics body
   */
  updateMeshFromBody(mesh: any, body: CANNON.Body): void {
    mesh.position.copy(body.position as any);
    mesh.quaternion.copy(body.quaternion as any);
  }

  /**
   * Update body position from mesh (for picking)
   */
  updateBodyFromMesh(body: CANNON.Body, mesh: any): void {
    body.position.copy(mesh.position as any);
    body.quaternion.copy(mesh.quaternion as any);
  }

  /**
   * Apply force to body
   */
  applyForce(
    id: string,
    force: CANNON.Vec3,
    point?: CANNON.Vec3
  ): boolean {
    const physicsBody = this.bodies.get(id);
    if (!physicsBody) return false;

    if (point) {
      physicsBody.body.applyForce(force, point);
    } else {
      physicsBody.body.velocity.vadd(force, physicsBody.body.velocity);
    }
    return true;
  }

  /**
   * Create point-to-point constraint (for dragging)
   */
  createPointConstraint(
    bodyId: string,
    targetPosition: CANNON.Vec3,
    constraintId?: string
  ): string {
    const physicsBody = this.bodies.get(bodyId);
    if (!physicsBody) return '';

    const id = constraintId || `constraint_${bodyId}_${Date.now()}`;

    // Remove old constraint if exists
    if (this.constraints.has(id)) {
      const oldConstraint = this.constraints.get(id);
      if (oldConstraint) {
        this.world.removeConstraint(oldConstraint);
      }
    }

    // Create a fixed body at target position
    const fixedBody = new CANNON.Body({ mass: 0 });
    fixedBody.position.copy(targetPosition);

    // Create point-to-point constraint
    const constraint = new CANNON.PointToPointConstraint(
      physicsBody.body,
      new CANNON.Vec3(0, 0, 0),
      fixedBody,
      new CANNON.Vec3(0, 0, 0)
    );

    this.world.addConstraint(constraint);
    this.constraints.set(id, constraint);

    // Store the fixed body for later updates
    (constraint as any).fixedBody = fixedBody;

    return id;
  }

  /**
   * Update dragging constraint target
   */
  updateConstraintTarget(constraintId: string, newTarget: CANNON.Vec3): boolean {
    const constraint = this.constraints.get(constraintId);
    if (!constraint) return false;

    const fixedBody = (constraint as any).fixedBody;
    if (fixedBody) {
      fixedBody.position.copy(newTarget);
    }
    return true;
  }

  /**
   * Remove constraint
   */
  removeConstraint(constraintId: string): boolean {
    const constraint = this.constraints.get(constraintId);
    if (!constraint) return false;

    this.world.removeConstraint(constraint);
    this.constraints.delete(constraintId);
    return true;
  }

  /**
   * Remove body
   */
  removeBody(id: string): boolean {
    const physicsBody = this.bodies.get(id);
    if (!physicsBody) return false;

    this.world.removeBody(physicsBody.body);
    this.bodies.delete(id);
    return true;
  }

  /**
   * Step physics simulation
   */
  step(): void {
    this.world.step(this.timeStep);
  }

  /**
   * Set gravity
   */
  setGravity(x: number, y: number, z: number): void {
    this.world.gravity.set(x, y, z);
  }

  /**
   * Get all bodies
   */
  getAllBodies(): Map<string, PhysicsBody> {
    return this.bodies;
  }

  /**
   * Clear all bodies and constraints
   */
  clear(): void {
    this.bodies.forEach((physicsBody) => {
      this.world.removeBody(physicsBody.body);
    });
    this.constraints.forEach((constraint) => {
      this.world.removeConstraint(constraint);
    });
    this.bodies.clear();
    this.constraints.clear();
  }

  /**
   * Check if body is in contact with ground
   */
  isBodyOnGround(id: string): boolean {
    const physicsBody = this.bodies.get(id);
    if (!physicsBody) return false;

    const contacts = this.world.contacts;
    for (let i = 0; i < contacts.length; i++) {
      const contact = contacts[i];
      if (
        (contact.bi === physicsBody.body && contact.bj?.id === 0) ||
        (contact.bj === physicsBody.body && contact.bi?.id === 0)
      ) {
        return true;
      }
    }
    return false;
  }
}

export default PhysicsService;
