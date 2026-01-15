// Chemical and Physical Properties
export interface ChemicalProperties {
  meltingPoint: number;
  boilingPoint: number;
  density: number;
  solubility: Record<string, number>;
  reactivity: string[];
  thermodynamicData: ThermodynamicProperties;
}

export interface ThermodynamicProperties {
  enthalpy: number;
  entropy: number;
  gibbsFreeEnergy: number;
  heatCapacity: number;
}

// Chemical Compound Model
export interface Chemical {
  id: string;
  name: string;
  commonNames: string[];
  formula: string;
  molecularWeight: number;
  structure?: MolecularStructure;
  properties: ChemicalProperties;
  safetyData: SafetyDataSheet;
  spectralData?: SpectralData;
  color?: string;
  state?: 'solid' | 'liquid' | 'gas';
}

export interface MolecularStructure {
  smiles?: string;
  inchi?: string;
  molFile?: string;
}

export interface SafetyDataSheet {
  hazards: string[];
  incompatibleMaterials: string[];
  storageConditions: string;
  disposalMethod: string;
  firstAidMeasures: string;
}

export interface SpectralData {
  irSpectrum?: Record<number, number>;
  uvSpectrum?: Record<number, number>;
  nmrSpectrum?: Record<string, unknown>;
  massSpectrum?: Record<number, number>;
}

// Nigerian Herb Model
export interface Phytochemical {
  name: string;
  type: 'alkaloid' | 'saponin' | 'phenol' | 'flavonoid' | 'terpene' | 'glycoside';
  concentration: number;
  bioactivity: string[];
}

export interface ExtractionMethod {
  name: string;
  solvent: string;
  temperature: number;
  duration: number;
  yield: number;
}

export interface TherapeuticProperty {
  property: string;
  description: string;
  evidence: string;
}

export interface NigerianHerb {
  id: string;
  botanicalName: string;
  commonNames: string[];
  nigerianNames: string[];
  family: string;
  phytochemicals: Phytochemical[];
  traditionalUses: string[];
  activeCompounds: string[];
  extractionMethods: ExtractionMethod[];
  therapeuticProperties: TherapeuticProperty[];
  color?: string;
  toxicity?: string;
}

// Equipment Model
export type EquipmentType =
  | 'beaker'
  | 'flask'
  | 'burette'
  | 'pipette'
  | 'funnel'
  | 'stirrer'
  | 'thermometer'
  | 'spectrophotometer'
  | 'reactor'
  | 'separator'
  | 'condenser'
  | 'distiller';

export interface OperatingRange {
  minTemperature: number;
  maxTemperature: number;
  minPressure: number;
  maxPressure: number;
}

export interface Dimensions3D {
  width: number;
  height: number;
  depth: number;
}

export interface EquipmentSpecs {
  dimensions: Dimensions3D;
  material: string;
  maxTemperature?: number;
  maxPressure?: number;
  accuracy?: number;
  volume?: number;
}

export interface Equipment {
  id: string;
  name: string;
  type: EquipmentType;
  specifications: EquipmentSpecs;
  physicsProperties?: {
    mass: number;
    friction: number;
  };
  interactions: string[];
  capacity?: number;
  precision?: number;
  operatingRange?: OperatingRange;
  color?: string;
}

// Reaction Model
export interface ReactionParticipant {
  chemicalId: string;
  coefficient: number;
  state: 'solid' | 'liquid' | 'gas' | 'aqueous';
}

export interface ReactionMechanism {
  steps: ReactionStep[];
  overallType: string;
}

export interface ReactionStep {
  description: string;
  rate: number;
  intermediate?: string;
}

export interface KineticData {
  activationEnergy: number;
  rateConstant: number;
  orderOfReaction: number;
  halfLife?: number;
}

export interface ReactionConditions {
  temperature: number;
  pressure: number;
  pH?: number;
  catalysts?: string[];
  solvent?: string;
  atmosphere?: 'air' | 'inert' | 'reducing' | 'oxidizing';
  duration?: number;
}

export interface Reaction {
  id: string;
  reactants: ReactionParticipant[];
  products: ReactionParticipant[];
  conditions: ReactionConditions;
  mechanism: ReactionMechanism;
  kinetics: KineticData;
  thermodynamics: ThermodynamicProperties;
  safetyWarnings: string[];
  type: string;
}

export interface ReactionResult {
  products: Chemical[];
  yield: number;
  byproducts: Chemical[];
  energyChange: number;
  timeEstimate: number;
}

// Workstation Model
export type WorkstationType =
  | 'synthesis'
  | 'analysis'
  | 'extraction'
  | 'distillation'
  | 'spectroscopy'
  | 'titration';

export interface Workstation {
  id: string;
  name: string;
  type: WorkstationType;
  equipment: Equipment[];
  materials: Chemical[];
  temperature: number;
  pressure: number;
  pH?: number;
}

// Environmental State
export interface EnvironmentalState {
  temperature: number;
  pressure: number;
  humidity: number;
  lightIntensity: number;
  atmosphere: string;
}

// Experiment Model
export interface ExperimentStep {
  id: string;
  order: number;
  description: string;
  equipment: string[];
  materials: string[];
  targetConditions: ReactionConditions;
  expectedResults: string[];
}

export interface Observation {
  time: Date;
  description: string;
  temperature: number;
  pressure: number;
  colorChange?: string;
  gasEvolution?: boolean;
}

export interface ExperimentResult {
  product: Chemical;
  yield: number;
  purity?: number;
  spectralData?: SpectralData;
}

export interface ExperimentSession {
  id: string;
  userId: string;
  name: string;
  title: string;
  description: string;
  startTime: Date;
  endTime?: Date;
  status: 'in-progress' | 'completed' | 'failed' | 'paused';
  procedures: ExperimentStep[];
  observations: Observation[];
  results: ExperimentResult[];
  equipment: Equipment[];
  materials: Chemical[];
  workstation: WorkstationType;
  aiInteractions: AIInteraction[];
  savedProgress: number;
}

// AI Interaction Model
export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AIInteraction {
  id: string;
  messages: AIMessage[];
  context: string;
  timestamp: Date;
}

// Property Analysis
export interface MolecularAnalysis {
  name: string;
  formula: string;
  molecularWeight: number;
  properties: ChemicalProperties;
  spectralData?: SpectralData;
}

export interface MixtureAnalysis {
  components: Chemical[];
  proportions: number[];
  properties: ChemicalProperties;
  phaseBehavior: string;
}

// Redux State Models
export interface LabState {
  activeWorkstation: string | null;
  workstations: Workstation[];
  environmentalConditions: EnvironmentalState;
  currentExperiment: ExperimentSession | null;
  experiments: ExperimentSession[];
}

export interface DatabaseState {
  chemicals: Record<string, Chemical>;
  herbs: Record<string, NigerianHerb>;
  equipment: Record<string, Equipment>;
  reactions: Record<string, Reaction>;
  loading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarOpen: boolean;
  selectedTab: string;
  modalOpen: boolean;
  modalContent: string | null;
  notifications: Notification[];
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: Date;
  duration?: number;
}

// Visualization Models
export interface Scene3D {
  scale: number;
  rotation: { x: number; y: number; z: number };
  position: { x: number; y: number; z: number };
}

export interface PhysicsBody {
  id: string;
  mass: number;
  velocity: { x: number; y: number; z: number };
  position: { x: number; y: number; z: number };
  rotation: { x: number; y: number; z: number };
  friction: number;
}
