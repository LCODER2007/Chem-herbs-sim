import type { Chemical } from '../types';

export type SafetyRisk = 'safe' | 'caution' | 'warning' | 'danger';

export interface SafetyAssessment {
  risk: SafetyRisk;
  score: number; // 0-100, higher = more dangerous
  hazards: string[];
  incompatibilities: string[];
  precautions: string[];
  equipmentNeeded: string[];
  emergencyProcedure: string;
  references: string[];
}

export interface CompatibilityWarning {
  compatible: boolean;
  risk: SafetyRisk;
  message: string;
  hazards: string[];
  precautions: string[];
}

/**
 * Chemical Compatibility Matrix
 * Defines known incompatible chemical pairs and their hazards
 */
const INCOMPATIBILITY_MATRIX: Record<string, Record<string, string>> = {
  // Acids
  'hcl': {
    'naoh': 'HEAT - Neutralization generates heat',
    'koh': 'HEAT - Neutralization generates heat',
    'ca(oh)2': 'HEAT - Neutralization generates heat',
    'permanganate': 'OXIDANT - May cause oxidation',
    'peroxide': 'OXIDANT - May cause vigorous reaction',
  },
  'h2so4': {
    'naoh': 'EXTREME HEAT - Dilution is highly exothermic',
    'koh': 'EXTREME HEAT - Dilution is highly exothermic',
    'ca(oh)2': 'EXTREME HEAT - Dilution is highly exothermic',
    'alcohol': 'HEAT + FLAMMABLE - Exothermic + vapor ignition risk',
    'water': 'EXTREME HEAT - Add acid to water, never water to acid',
    'permanganate': 'OXIDANT - Vigorous reaction',
    'peroxide': 'OXIDANT - Vigorous reaction',
  },
  'hno3': {
    'base': 'HEAT - Neutralization generates heat',
    'metal': 'TOXIC GAS - NO2/NO gases produced',
    'copper': 'TOXIC GAS - NO2 gas (reddish, toxic)',
    'alcohol': 'EXPLOSIVE - Can form unstable products',
    'organic': 'OXIDATION - May be vigorous/explosive',
  },

  // Bases
  'naoh': {
    'acid': 'HEAT - Neutralization generates heat',
    'aluminum': 'HYDROGEN GAS - Explosive H2 produced',
    'zinc': 'HYDROGEN GAS - Explosive H2 produced',
    'ammonia': 'CORROSIVE - Solution gets very hot',
  },
  'koh': {
    'acid': 'HEAT - Neutralization generates heat',
    'aluminum': 'HYDROGEN GAS - Explosive H2 produced',
    'zinc': 'HYDROGEN GAS - Explosive H2 produced',
  },

  // Oxidizers
  'permanganate': {
    'acid': 'OXIDATION - May ignite',
    'organic': 'OXIDATION - May ignite combustibles',
    'reducer': 'VIGOROUS - Can be explosive',
  },
  'peroxide': {
    'acid': 'VIGOROUS - Decomposition accelerates',
    'metal': 'VIGOROUS - Rapid decomposition',
    'catalyst': 'EXPLOSIVE - Catalyst speeds decomposition',
  },
  'chlorine': {
    'ammonia': 'TOXIC GAS - Chloramine gas produced',
    'organic': 'CHLORINATION - May be vigorous',
    'water': 'CORROSIVE ACID - Forms HCl and HOCl',
  },

  // Metals
  'sodium': {
    'water': 'EXPLOSIVE - Rapid H2 production + heat',
    'alcohol': 'EXPLOSIVE - Similar to water reaction',
    'acid': 'EXPLOSIVE - Vigorous H2 production',
    'oxygen': 'BURNING - Spontaneous combustion',
  },
  'potassium': {
    'water': 'EXPLOSIVE - Rapid H2 + heat + ignition',
    'alcohol': 'EXPLOSIVE - Similar to water',
    'acid': 'EXPLOSIVE - Vigorous reaction',
  },
  'calcium': {
    'water': 'HEAT - Slaked lime formation',
  },
  'magnesium': {
    'water': 'SLOW - Reacts slowly, minimal hazard',
    'acid': 'HYDROGEN GAS - Flammable gas produced',
  },

  // Ammonia
  'ammonia': {
    'acid': 'HEAT + FUMES - Neutralization + NH3 fumes',
    'chlorine': 'TOXIC GAS - Chloramine gas (extremely toxic)',
    'bleach': 'TOXIC GAS - Chloramine gas produced',
  },

  // Flammables
  'alcohol': {
    'permanganate': 'FIRE - Oxidation may ignite',
    'acid': 'HEAT - Exothermic mixing',
    'heat': 'FLAMMABLE - Vapor ignition risk',
    'oxygen': 'FIRE - Highly flammable in oxygen',
  },
};

/**
 * Chemical Hazard Database
 */
const CHEMICAL_HAZARDS: Record<string, string[]> = {
  'hcl': ['CORROSIVE', 'TOXIC FUMES', 'SKIN BURNS', 'EYE DAMAGE'],
  'h2so4': ['CORROSIVE', 'EXTREME HEAT', 'SKIN BURNS', 'BLINDNESS RISK'],
  'hno3': ['CORROSIVE', 'OXIDIZER', 'TOXIC FUMES', 'SKIN BURNS'],
  'naoh': ['CORROSIVE', 'SKIN BURNS', 'BLINDNESS RISK', 'HEAT GENERATION'],
  'koh': ['CORROSIVE', 'SKIN BURNS', 'BLINDNESS RISK', 'HEAT GENERATION'],
  'permanganate': ['OXIDIZER', 'IGNITION RISK', 'STAINING', 'THERMAL HAZARD'],
  'peroxide': ['OXIDIZER', 'DECOMPOSITION', 'THERMAL HAZARD', 'VAPOR HAZARD'],
  'chlorine': ['TOXIC GAS', 'CORROSIVE', 'RESPIRATORY', 'GREENISH GAS'],
  'ammonia': ['TOXIC GAS', 'PUNGENT', 'RESPIRATORY', 'CORROSIVE'],
  'sodium': ['REACTIVE METAL', 'FIRE HAZARD', 'EXPLOSIVE', 'HEAT GENERATION'],
  'potassium': ['REACTIVE METAL', 'FIRE HAZARD', 'EXPLOSIVE', 'HEAT GENERATION'],
  'calcium': ['REACTIVE METAL', 'HEAT GENERATION', 'MODERATE HAZARD'],
  'magnesium': ['REACTIVE METAL', 'FIRE HAZARD', 'BRIGHT FLAME', 'HARD TO EXTINGUISH'],
  'alcohol': ['FLAMMABLE', 'VAPOR HAZARD', 'EYE IRRITANT', 'SKIN IRRITANT'],
};

/**
 * Safety Precautions Database
 */
const SAFETY_PRECAUTIONS: Record<string, string[]> = {
  'corrosive': [
    'Wear acid-resistant gloves (nitrile or rubber)',
    'Wear chemical-resistant safety glasses/goggles',
    'Wear lab coat or protective apron',
    'Use in well-ventilated area or fume hood',
    'Have spill kit nearby',
    'Know location of eyewash station',
  ],
  'toxic_gas': [
    'Use fume hood or well-ventilated area',
    'Wear respiratory protection if appropriate',
    'Have warning sign posted',
    'Know symptoms of exposure',
    'Have escape route clear',
  ],
  'flammable': [
    'Keep away from ignition sources (flame, spark, hot surface)',
    'Use anti-static materials',
    'No smoking in area',
    'Have fire extinguisher nearby',
    'Use in well-ventilated area',
    'Keep container tightly sealed when not in use',
  ],
  'oxidizer': [
    'Keep away from combustible materials',
    'Store separately from fuels',
    'Avoid contact with organic materials',
    'Use in well-ventilated area',
    'Have fire extinguisher nearby',
  ],
  'explosive': [
    'Use minimal quantities',
    'Use behind blast shield',
    'Ensure good ventilation',
    'Have clear escape route',
    'Never mix unfamiliar chemicals',
    'Perform theoretical calculation first',
  ],
  'reactive_metal': [
    'Store under mineral oil or inert atmosphere',
    'Keep away from water and moisture',
    'Use metal spatula or forceps, never fingers',
    'Work in dry conditions',
    'Have sand or dry powder fire extinguisher nearby',
  ],
};

/**
 * Equipment Requirements by Hazard
 */
const EQUIPMENT_REQUIREMENTS: Record<string, string[]> = {
  'corrosive': ['Safety goggles', 'Chemical gloves', 'Lab coat', 'Fume hood (recommended)'],
  'toxic_gas': ['Fume hood (required)', 'Respiratory protection', 'Safety goggles'],
  'flammable': ['Fire extinguisher', 'Spill kit', 'Anti-static mat (recommended)'],
  'oxidizer': ['Fire extinguisher', 'Spill kit', 'Well-ventilated area'],
  'explosive': ['Blast shield', 'Fire extinguisher', 'First aid kit', 'Fume hood'],
  'reactive_metal': ['Dry powder extinguisher', 'Metal spatula', 'Dry working area'],
};

/**
 * SafetyService: Comprehensive chemical safety management
 */
export class SafetyService {
  /**
   * Assess safety of a single chemical
   */
  assessChemical(chemical: Chemical): SafetyAssessment {
    const hazards = this.getHazards(chemical);
    const risk = this.calculateRisk(hazards);
    const precautions = this.getPrecautions(hazards);
    const equipment = this.getEquipment(hazards);

    return {
      risk,
      score: this.riskToScore(risk),
      hazards,
      incompatibilities: chemical.safetyData?.incompatibleMaterials || [],
      precautions,
      equipmentNeeded: equipment,
      emergencyProcedure: this.getEmergencyProcedure(chemical),
      references: [`SDS for ${chemical.name}`, 'NFPA 704', 'GHS Classification'],
    };
  }

  /**
   * Check compatibility between two chemicals
   */
  checkCompatibility(chem1: Chemical, chem2: Chemical): CompatibilityWarning {
    const name1 = chem1.name.toLowerCase();
    const name2 = chem2.name.toLowerCase();
    const formula1 = chem1.formula.toLowerCase();
    const formula2 = chem2.formula.toLowerCase();

    // Check incompatibility matrix
    for (const [key1, dict] of Object.entries(INCOMPATIBILITY_MATRIX)) {
      for (const [key2, hazardMsg] of Object.entries(dict)) {
        const matches1 = name1.includes(key1) || name1.includes(key2) ||
                         formula1.includes(key1) || formula1.includes(key2);
        const matches2 = name2.includes(key1) || name2.includes(key2) ||
                         formula2.includes(key1) || formula2.includes(key2);

        if (matches1 && matches2) {
          return {
            compatible: false,
            risk: 'danger',
            message: `⚠️ DANGEROUS: ${hazardMsg}`,
            hazards: this.extractHazardsFromMessage(hazardMsg),
            precautions: this.getPrecautionsForHazard(hazardMsg),
          };
        }
      }
    }

    // Check if incompatible materials listed in SDS
    if (chem1.safetyData?.incompatibleMaterials?.includes(chem2.name) ||
        chem2.safetyData?.incompatibleMaterials?.includes(chem1.name)) {
      return {
        compatible: false,
        risk: 'danger',
        message: `⚠️ INCOMPATIBLE: These chemicals are listed as incompatible in Safety Data Sheets`,
        hazards: ['INCOMPATIBILITY', 'UNKNOWN REACTION HAZARD'],
        precautions: ['DO NOT MIX', 'Separate storage required'],
      };
    }

    // General compatibility check
    const hazards1 = this.getHazards(chem1);
    const hazards2 = this.getHazards(chem2);
    
    let risk: SafetyRisk = 'safe';
    const hazardCombination: string[] = [];

    // Check hazard combinations
    if (hazards1.includes('OXIDIZER') && hazards2.includes('FLAMMABLE')) {
      risk = 'danger';
      hazardCombination.push('Oxidizer + Flammable');
    }
    if (hazards1.includes('CORROSIVE') && hazards2.includes('CORROSIVE')) {
      risk = 'warning';
      hazardCombination.push('Two corrosives');
    }
    if ((hazards1.includes('REACTIVE METAL') || hazards2.includes('REACTIVE METAL')) &&
        (hazards1.includes('WATER') || hazards2.includes('WATER'))) {
      risk = 'danger';
      hazardCombination.push('Reactive metal with water');
    }

    if (risk !== 'safe') {
      return {
        compatible: risk !== 'danger',
        risk,
        message: `⚠️ ${risk.toUpperCase()}: ${hazardCombination.join(', ')}`,
        hazards: hazardCombination,
        precautions: this.getPrecautionsForHazard(hazardCombination.join(', ')),
      };
    }

    return {
      compatible: true,
      risk: 'safe',
      message: '✅ These chemicals appear compatible for mixing',
      hazards: [],
      precautions: ['Standard lab safety procedures apply'],
    };
  }

  /**
   * Get detailed hazard information
   */
  private getHazards(chemical: Chemical): string[] {
    const name = chemical.name.toLowerCase();
    
    // Check database
    for (const [key, hazards] of Object.entries(CHEMICAL_HAZARDS)) {
      if (name.includes(key)) {
        return hazards;
      }
    }

    // Fall back to SDS hazards
    return chemical.safetyData?.hazards || ['UNKNOWN HAZARD'];
  }

  /**
   * Calculate risk level from hazards
   */
  private calculateRisk(hazards: string[]): SafetyRisk {
    const hazardStr = hazards.join('|').toUpperCase();

    if (hazardStr.includes('EXPLOSIVE') || hazardStr.includes('REACTIVE METAL')) {
      return 'danger';
    }
    if (hazardStr.includes('TOXIC GAS') || hazardStr.includes('EXTREME HEAT') ||
        hazardStr.includes('BLINDNESS')) {
      return 'warning';
    }
    if (hazardStr.includes('CORROSIVE') || hazardStr.includes('OXIDIZER') ||
        hazardStr.includes('FLAMMABLE')) {
      return 'caution';
    }
    return 'safe';
  }

  /**
   * Convert risk to numerical score (0-100)
   */
  private riskToScore(risk: SafetyRisk): number {
    switch (risk) {
      case 'danger': return 75;
      case 'warning': return 50;
      case 'caution': return 25;
      case 'safe': return 0;
    }
  }

  /**
   * Get precautions for hazards
   */
  private getPrecautions(hazards: string[]): string[] {
    const precautions = new Set<string>();

    for (const hazard of hazards) {
      const hazardLower = hazard.toLowerCase();
      for (const [key, precs] of Object.entries(SAFETY_PRECAUTIONS)) {
        if (hazardLower.includes(key) || key.includes(hazardLower.replace(/ /g, '_'))) {
          precs.forEach(p => precautions.add(p));
        }
      }
    }

    if (precautions.size === 0) {
      precautions.add('Consult Safety Data Sheet (SDS)');
      precautions.add('Follow institutional safety guidelines');
    }

    return Array.from(precautions);
  }

  /**
   * Get equipment needed for hazards
   */
  private getEquipment(hazards: string[]): string[] {
    const equipment = new Set<string>();

    for (const hazard of hazards) {
      const hazardLower = hazard.toLowerCase();
      for (const [key, equip] of Object.entries(EQUIPMENT_REQUIREMENTS)) {
        if (hazardLower.includes(key) || key.includes(hazardLower.replace(/ /g, '_'))) {
          equip.forEach(e => equipment.add(e));
        }
      }
    }

    if (equipment.size === 0) {
      equipment.add('Safety goggles');
      equipment.add('Lab coat');
    }

    return Array.from(equipment);
  }

  /**
   * Extract hazards from compatibility message
   */
  private extractHazardsFromMessage(message: string): string[] {
    const hazards: string[] = [];
    if (message.includes('HEAT')) hazards.push('THERMAL HAZARD');
    if (message.includes('TOXIC')) hazards.push('TOXIC GAS');
    if (message.includes('EXPLOSIVE')) hazards.push('EXPLOSION RISK');
    if (message.includes('GAS')) hazards.push('GAS GENERATION');
    if (message.includes('OXIDAT')) hazards.push('OXIDATION');
    if (message.includes('FIRE')) hazards.push('FIRE HAZARD');
    return hazards.length > 0 ? hazards : ['INCOMPATIBILITY'];
  }

  /**
   * Get precautions for specific hazard
   */
  private getPrecautionsForHazard(hazardMsg: string): string[] {
    const precs = new Set<string>();

    const hazardLower = hazardMsg.toLowerCase();
    if (hazardLower.includes('heat')) {
      precs.add('Add slowly to avoid temperature spike');
      precs.add('Use an ice bath or cool environment');
      precs.add('Work behind a blast shield');
    }
    if (hazardLower.includes('gas')) {
      precs.add('Use fume hood');
      precs.add('Ensure good ventilation');
      precs.add('Wear respiratory protection if needed');
    }
    if (hazardLower.includes('explosive')) {
      precs.add('Use minimal quantities');
      precs.add('Work behind blast shield');
      precs.add('Have emergency procedures in place');
    }
    if (hazardLower.includes('fire')) {
      precs.add('Keep fire extinguisher nearby');
      precs.add('Away from ignition sources');
      precs.add('No smoking in area');
    }

    if (precs.size === 0) {
      precs.add('Review Safety Data Sheets before use');
      precs.add('Follow institutional protocols');
    }

    return Array.from(precs);
  }

  /**
   * Get emergency procedure for chemical
   */
  private getEmergencyProcedure(chemical: Chemical): string {
    const hazards = chemical.safetyData?.hazards || [];
    const hazardStr = hazards.join('|').toUpperCase();

    if (hazardStr.includes('CORROSIVE')) {
      return `SKIN CONTACT: Rinse immediately with water for at least 15 minutes. Remove contaminated clothing. Seek medical attention. EYE CONTACT: Rinse with water for at least 15 minutes. Seek medical attention immediately. INHALATION: Move to fresh air. INGESTION: Do NOT induce vomiting. Seek medical attention.`;
    }
    if (hazardStr.includes('TOXIC')) {
      return `Seek medical attention immediately. Provide medical personnel with Safety Data Sheet. INHALATION: Move to fresh air. SKIN/EYE: Rinse with water. INGESTION: Do NOT induce vomiting.`;
    }
    if (hazardStr.includes('FLAMMABLE')) {
      return `FIRE: Use appropriate fire extinguisher (dry powder, CO2, or foam). Do NOT use water. Move container away from fire if safe. Allow to burn if unable to extinguish safely.`;
    }

    return `Review Safety Data Sheet and institutional emergency procedures. Call emergency services (911 in US) for serious injuries or exposure.`;
  }

  /**
   * Get safety alert for display
   */
  getSafetyAlert(risk: SafetyRisk): { icon: string; color: string; message: string } {
    switch (risk) {
      case 'danger':
        return {
          icon: '🚫',
          color: '#FF3333',
          message: 'DANGER - High Risk Reaction',
        };
      case 'warning':
        return {
          icon: '⚠️',
          color: '#FF9500',
          message: 'WARNING - Moderate Risk',
        };
      case 'caution':
        return {
          icon: '⚡',
          color: '#FFD700',
          message: 'CAUTION - Low Risk',
        };
      case 'safe':
        return {
          icon: '✅',
          color: '#00DD77',
          message: 'SAFE - Standard Precautions',
        };
    }
  }
}

// Export singleton
export const safetyService = new SafetyService();

export default SafetyService;
