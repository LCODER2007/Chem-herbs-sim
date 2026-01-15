import type { Chemical } from '../types';

export interface ReactionResult {
  success: boolean;
  reactants: Array<{ chemicalId: string; quantity?: number; state: string }>;
  products: Array<{ chemicalId: string; quantity?: number; state?: string }>;
  energy: number; // kJ/mol
  enthalpy: number; // ΔH (kJ/mol)
  entropy: number; // ΔS (J/mol·K)
  gibbsFreeEnergy: number; // ΔG (kJ/mol)
  equilibriumConstant: number; // Keq
  yieldPercent: number;
  temperatureChange: number; // °C
  isExothermic: boolean;
  isEndothermic: boolean;
  isSpontaneous: boolean;
  particleEffects: ParticleEffect[];
}

export interface ParticleEffect {
  type: 'smoke' | 'flame' | 'sparkle' | 'bubble' | 'color_change';
  intensity: number; // 0-1
  duration: number; // ms
  color: string;
  position: { x: number; y: number; z: number };
}

export class ReactionService {
  private static instance: ReactionService;

  private constructor() {}

  static getInstance(): ReactionService {
    if (!ReactionService.instance) {
      ReactionService.instance = new ReactionService();
    }
    return ReactionService.instance;
  }

  /**
   * Calculate reaction between two chemicals
   */
  calculateReaction(
    reactant1: Chemical,
    reactant2: Chemical,
    temperature: number = 298.15 // K (25°C)
  ): ReactionResult {
    // Determine if reaction is possible
    const reactivityScore = this.calculateReactivity(reactant1, reactant2);
    
    if (reactivityScore < 0.3) {
      return this.createNoReactionResult(reactant1, reactant2);
    }

    // Calculate thermodynamic properties
    const enthalpy = this.calculateEnthalpy(reactant1, reactant2);
    const entropy = this.calculateEntropy(reactant1, reactant2);
    const gibbsFreeEnergy = this.calculateGibbsFreeEnergy(
      enthalpy,
      entropy,
      temperature
    );

    // Calculate equilibrium constant
    const equilibriumConstant = this.calculateEquilibriumConstant(
      gibbsFreeEnergy,
      temperature
    );

    // Predict products
    const products = this.predictProducts(reactant1, reactant2);

    // Calculate yield
    const yieldPercent = Math.min(100, 60 + reactivityScore * 30);

    // Temperature change
    const temperatureChange = this.calculateTemperatureChange(enthalpy);

    // Particle effects
    const particleEffects = this.generateParticleEffects(
      enthalpy,
      reactant1,
      reactant2
    );

    return {
      success: true,
      reactants: [
        { chemicalId: reactant1.id, quantity: 1, state: reactant1.state || 'solid' },
        { chemicalId: reactant2.id, quantity: 1, state: reactant2.state || 'solid' },
      ],
      products,
      energy: Math.abs(enthalpy),
      enthalpy,
      entropy,
      gibbsFreeEnergy,
      equilibriumConstant,
      yieldPercent,
      temperatureChange,
      isExothermic: enthalpy < 0,
      isEndothermic: enthalpy > 0,
      isSpontaneous: gibbsFreeEnergy < 0,
      particleEffects,
    };
  }

  /**
   * Calculate reactivity score between two chemicals (0-1)
   */
  private calculateReactivity(chem1: Chemical, chem2: Chemical): number {
    let score = 0;

    // State compatibility
    if (chem1.state === chem2.state) score += 0.1;
    if (chem1.state === 'liquid' || chem2.state === 'liquid') score += 0.2;

    // Reactivity property (use array length as reactivity score)
    const reactivity1 = chem1.properties?.reactivity?.length || 1;
    const reactivity2 = chem2.properties?.reactivity?.length || 1;
    score += (reactivity1 + reactivity2) / 20; // Normalize to 0-1

    // Chemical compatibility (simple heuristic)
    const name1 = chem1.name.toLowerCase();
    const name2 = chem2.name.toLowerCase();

    // Acid-base reactions
    if (
      (name1.includes('acid') && name2.includes('base')) ||
      (name1.includes('base') && name2.includes('acid'))
    ) {
      score += 0.4;
    }

    // Metal-acid reactions
    if (
      (name1.includes('metal') && name2.includes('acid')) ||
      (name1.includes('acid') && name2.includes('metal'))
    ) {
      score += 0.3;
    }

    return Math.min(1, score);
  }

  /**
   * Calculate enthalpy change (ΔH) in kJ/mol
   */
  private calculateEnthalpy(chem1: Chemical, chem2: Chemical): number {
    const thermo1 = chem1.properties?.thermodynamicData;
    const thermo2 = chem2.properties?.thermodynamicData;

    if (!thermo1 || !thermo2) {
      // Default reaction energy based on reactivity
      const reactivity = this.calculateReactivity(chem1, chem2);
      return -200 * reactivity; // Exothermic by default
    }

    // ΔH_reaction = Σ H_products - Σ H_reactants
    const reactantEnthalpy =
      (thermo1.enthalpy || -285.8) +
      (thermo2.enthalpy || -286.0);
    
    // Simple product estimation
    const productEnthalpy = reactantEnthalpy * 0.7; // 70% of reactant energy

    return productEnthalpy - reactantEnthalpy;
  }

  /**
   * Calculate entropy change (ΔS) in J/mol·K
   */
  private calculateEntropy(chem1: Chemical, chem2: Chemical): number {
    const thermo1 = chem1.properties?.thermodynamicData;
    const thermo2 = chem2.properties?.thermodynamicData;

    if (!thermo1 || !thermo2) {
      return 50; // Assumed entropy increase
    }

    // ΔS = S_products - S_reactants
    const reactantEntropy =
      (thermo1.entropy || 69.9) +
      (thermo2.entropy || 70.0);

    // Products typically have higher entropy
    return reactantEntropy * 0.2;
  }

  /**
   * Calculate Gibbs free energy (ΔG = ΔH - TΔS)
   */
  private calculateGibbsFreeEnergy(
    enthalpy: number,
    entropy: number,
    temperature: number
  ): number {
    // Convert entropy to kJ/mol·K
    const entropyKJ = entropy / 1000;
    return enthalpy - temperature * entropyKJ;
  }

  /**
   * Calculate equilibrium constant (K_eq = e^(-ΔG/RT))
   */
  private calculateEquilibriumConstant(
    gibbsFreeEnergy: number,
    temperature: number
  ): number {
    const R = 0.008314; // Gas constant (kJ/mol·K)
    const exponent = -gibbsFreeEnergy / (R * temperature);
    return Math.exp(Math.min(exponent, 100)); // Cap to prevent overflow
  }

  /**
   * Calculate temperature change from reaction (ΔT = Q / (m * c))
   * Assuming 100mL of liquid with specific heat ~4.18 kJ/kg·K
   */
  private calculateTemperatureChange(enthalpy: number): number {
    const mass = 0.1; // kg (100 mL of water)
    const specificHeat = 4.18; // kJ/kg·K
    return Math.abs(enthalpy) / (mass * specificHeat);
  }

  /**
   * Predict products from reaction
   */
  private predictProducts(chem1: Chemical, chem2: Chemical): Array<{ chemicalId: string; quantity?: number; state?: string }> {
    const products: Array<{ chemicalId: string; quantity?: number; state?: string }> = [];
    const name1 = chem1.name.toLowerCase();
    const name2 = chem2.name.toLowerCase();

    // Acid-base neutralization
    if (
      (name1.includes('acid') && name2.includes('base')) ||
      (name1.includes('base') && name2.includes('acid'))
    ) {
      products.push({
        chemicalId: 'H2O',
        quantity: 1,
        state: 'liquid',
      });
      products.push({
        chemicalId: 'salt',
        quantity: 1,
        state: 'solid',
      });
    }
    // Metal-acid reaction
    else if (
      (name1.includes('metal') && name2.includes('acid')) ||
      (name1.includes('acid') && name2.includes('metal'))
    ) {
      products.push({
        chemicalId: 'salt',
        quantity: 1,
        state: 'solid',
      });
      products.push({
        chemicalId: 'H2',
        quantity: 1,
        state: 'gas',
      });
    }
    // Combustion
    else if (name1.includes('oxygen') || name2.includes('oxygen')) {
      products.push({
        chemicalId: 'CO2',
        quantity: 1,
        state: 'gas',
      });
      products.push({
        chemicalId: 'H2O',
        quantity: 1,
        state: 'gas',
      });
    }
    // Generic reaction
    else {
      products.push({
        chemicalId: 'product_1',
        quantity: 0.7,
      });
      products.push({
        chemicalId: 'product_2',
        quantity: 0.3,
      });
    }

    return products;
  }

  /**
   * Generate visual particle effects based on reaction
   */
  private generateParticleEffects(
    enthalpy: number,
    chem1: Chemical,
    chem2: Chemical
  ): ParticleEffect[] {
    const effects: ParticleEffect[] = [];

    // Intensity based on enthalpy magnitude
    const intensity = Math.min(1, Math.abs(enthalpy) / 500);

    // Exothermic - flames and heat
    if (enthalpy < 0) {
      effects.push({
        type: 'flame',
        intensity: intensity * 0.8,
        duration: 2000,
        color: '#FF6B35',
        position: { x: 0, y: 50, z: 0 },
      });
      effects.push({
        type: 'smoke',
        intensity: intensity * 0.6,
        duration: 3000,
        color: '#cccccc',
        position: { x: 0, y: 60, z: 0 },
      });
    }
    // Endothermic - sparkles and frost
    else {
      effects.push({
        type: 'sparkle',
        intensity: intensity * 0.7,
        duration: 2000,
        color: '#00D4FF',
        position: { x: 0, y: 50, z: 0 },
      });
    }

    // Gas production
    const name1 = chem1.name.toLowerCase();
    const name2 = chem2.name.toLowerCase();
    if (name1.includes('acid') || name2.includes('acid')) {
      effects.push({
        type: 'bubble',
        intensity: intensity * 0.5,
        duration: 1500,
        color: '#A020F0',
        position: { x: 0, y: 45, z: 0 },
      });
    }

    // Color change
    effects.push({
      type: 'color_change',
      intensity: 1,
      duration: 1000,
      color: '#00DD77',
      position: { x: 0, y: 50, z: 0 },
    });

    return effects;
  }

  /**
   * Create no-reaction result
   */
  private createNoReactionResult(
    chem1: Chemical,
    chem2: Chemical
  ): ReactionResult {
    return {
      success: false,
      reactants: [
        { chemicalId: chem1.id, quantity: 1, state: chem1.state || 'solid' },
        { chemicalId: chem2.id, quantity: 1, state: chem2.state || 'solid' },
      ],
      products: [],
      energy: 0,
      enthalpy: 0,
      entropy: 0,
      gibbsFreeEnergy: 0,
      equilibriumConstant: 0,
      yieldPercent: 0,
      temperatureChange: 0,
      isExothermic: false,
      isEndothermic: false,
      isSpontaneous: false,
      particleEffects: [],
    };
  }

  /**
   * Check chemical compatibility for safety
   */
  checkCompatibility(chem1: Chemical, chem2: Chemical): {
    compatible: boolean;
    risk: 'safe' | 'warning' | 'danger';
    message: string;
  } {
    const reactivity = this.calculateReactivity(chem1, chem2);

    if (reactivity < 0.2) {
      return {
        compatible: true,
        risk: 'safe',
        message: 'These chemicals are compatible',
      };
    } else if (reactivity < 0.6) {
      return {
        compatible: true,
        risk: 'warning',
        message: 'Caution: Reaction may occur. Use proper ventilation.',
      };
    } else {
      return {
        compatible: false,
        risk: 'danger',
        message: 'Warning: Highly reactive mixture. Keep separated.',
      };
    }
  }
}

export default ReactionService;
