import type { NigerianHerb } from '../types';

export const NIGERIAN_HERBS: NigerianHerb[] = [
  {
    id: 'neem',
    botanicalName: 'Azadirachta indica',
    commonNames: ['Neem', 'Indian lilac'],
    nigerianNames: ['Dogonyaro', 'Neem', 'Abuzi'],
    family: 'Meliaceae',
    phytochemicals: [
      {
        name: 'Azadirachtin',
        type: 'alkaloid',
        concentration: 2.5,
        bioactivity: ['Insecticide', 'Antimalarial', 'Anthelmintic'],
      },
      {
        name: 'Nimbin',
        type: 'alkaloid',
        concentration: 1.2,
        bioactivity: ['Immunomodulator', 'Anti-inflammatory'],
      },
      {
        name: 'Salannin',
        type: 'terpene',
        concentration: 0.8,
        bioactivity: ['Insecticide', 'Antimicrobial'],
      },
    ],
    traditionalUses: ['Malaria treatment', 'Skin conditions', 'Immune support', 'Antiparasitic'],
    activeCompounds: ['Azadirachtin', 'Nimbin', 'Salannin'],
    extractionMethods: [
      {
        name: 'Water extraction',
        solvent: 'Water',
        temperature: 80,
        duration: 120,
        yield: 8.5,
      },
      {
        name: 'Ethanol extraction',
        solvent: 'Ethanol',
        temperature: 70,
        duration: 240,
        yield: 12.3,
      },
    ],
    therapeuticProperties: [
      {
        property: 'Antimalarial',
        description: 'Effective against Plasmodium species',
        evidence: 'Multiple studies',
      },
      {
        property: 'Anti-inflammatory',
        description: 'Reduces inflammatory markers',
        evidence: 'Clinical trials',
      },
      {
        property: 'Anthelmintic',
        description: 'Parasite elimination',
        evidence: 'Traditional use confirmed',
      },
    ],
    color: '#2D5016',
    toxicity: 'Low toxicity at therapeutic doses',
  },
  {
    id: 'bitter-leaf',
    botanicalName: 'Vernonia amygdalina',
    commonNames: ['Bitter leaf', 'Vernonia'],
    nigerianNames: ['Bitter leaf', 'Ejere', 'Chinenunwu'],
    family: 'Asteraceae',
    phytochemicals: [
      {
        name: 'Vernotin',
        type: 'glycoside',
        concentration: 3.1,
        bioactivity: ['Antimalarial', 'Anticancer', 'Antimicrobial'],
      },
      {
        name: 'Vernomycin',
        type: 'phenol',
        concentration: 2.4,
        bioactivity: ['Antioxidant', 'Anti-inflammatory'],
      },
    ],
    traditionalUses: ['Malaria treatment', 'Stomach ailments', 'Fever reduction', 'Digestive aid'],
    activeCompounds: ['Vernotin', 'Vernomycin'],
    extractionMethods: [
      {
        name: 'Aqueous extract',
        solvent: 'Water',
        temperature: 90,
        duration: 60,
        yield: 9.2,
      },
    ],
    therapeuticProperties: [
      {
        property: 'Antimalarial',
        description: 'Strong activity against malaria parasites',
        evidence: 'Multiple ethnobotanical studies',
      },
      {
        property: 'Digestive support',
        description: 'Aids gastrointestinal health',
        evidence: 'Traditional use documented',
      },
    ],
    color: '#1B4D1B',
    toxicity: 'Generally safe, bitter taste',
  },
  {
    id: 'ginger',
    botanicalName: 'Zingiber officinale',
    commonNames: ['Ginger', 'Common ginger'],
    nigerianNames: ['Ginger', 'Jinja'],
    family: 'Zingiberaceae',
    phytochemicals: [
      {
        name: 'Gingerol',
        type: 'phenol',
        concentration: 4.2,
        bioactivity: ['Anti-inflammatory', 'Analgesic', 'Antiemetic'],
      },
      {
        name: 'Shogaol',
        type: 'phenol',
        concentration: 1.8,
        bioactivity: ['Thermogenic', 'Anti-inflammatory'],
      },
      {
        name: 'Zingibain',
        type: 'alkaloid',
        concentration: 0.5,
        bioactivity: ['Protease', 'Digestive enzyme'],
      },
    ],
    traditionalUses: ['Nausea relief', 'Digestion', 'Pain relief', 'Inflammation reduction'],
    activeCompounds: ['Gingerol', 'Shogaol', 'Zingibain'],
    extractionMethods: [
      {
        name: 'Hot water infusion',
        solvent: 'Water',
        temperature: 100,
        duration: 30,
        yield: 7.8,
      },
    ],
    therapeuticProperties: [
      {
        property: 'Antiemetic',
        description: 'Reduces nausea and vomiting',
        evidence: 'Clinical evidence strong',
      },
      {
        property: 'Anti-inflammatory',
        description: 'Reduces inflammatory response',
        evidence: 'Scientifically proven',
      },
    ],
    color: '#8B6914',
    toxicity: 'Non-toxic, well-tolerated',
  },
  {
    id: 'moringa',
    botanicalName: 'Moringa oleifera',
    commonNames: ['Moringa', 'Drumstick tree'],
    nigerianNames: ['Moringa', 'Ewe iyanu'],
    family: 'Moringaceae',
    phytochemicals: [
      {
        name: 'Glucosinolates',
        type: 'glycoside',
        concentration: 5.3,
        bioactivity: ['Antioxidant', 'Anticancer', 'Antimicrobial'],
      },
      {
        name: 'Flavonoids',
        type: 'flavonoid',
        concentration: 3.7,
        bioactivity: ['Antioxidant', 'Anti-inflammatory'],
      },
    ],
    traditionalUses: ['Nutritional supplement', 'Energy boost', 'Immune support', 'Wound healing'],
    activeCompounds: ['Glucosinolates', 'Flavonoids', 'Vitamins'],
    extractionMethods: [
      {
        name: 'Leaf powder',
        solvent: 'Dry extraction',
        temperature: 45,
        duration: 240,
        yield: 15.5,
      },
    ],
    therapeuticProperties: [
      {
        property: 'Nutritional support',
        description: 'High in vitamins and minerals',
        evidence: 'FAO documented',
      },
      {
        property: 'Antioxidant',
        description: 'Strong free radical scavenger',
        evidence: 'Laboratory confirmed',
      },
    ],
    color: '#2D5016',
    toxicity: 'Non-toxic, commonly consumed as food',
  },
  {
    id: 'aloe-vera',
    botanicalName: 'Aloe barbadensis',
    commonNames: ['Aloe vera', 'True aloe'],
    nigerianNames: ['Aloe vera', 'Oje-erin'],
    family: 'Aloaceae',
    phytochemicals: [
      {
        name: 'Aloin',
        type: 'glycoside',
        concentration: 2.1,
        bioactivity: ['Laxative', 'Anti-inflammatory', 'Antimicrobial'],
      },
      {
        name: 'Polysaccharides',
        type: 'saponin',
        concentration: 6.8,
        bioactivity: ['Immunomodulator', 'Wound healing'],
      },
    ],
    traditionalUses: ['Wound healing', 'Skin care', 'Digestive health', 'Immune support'],
    activeCompounds: ['Aloin', 'Polysaccharides', 'Acemannans'],
    extractionMethods: [
      {
        name: 'Gel extraction',
        solvent: 'Manual extraction',
        temperature: 25,
        duration: 15,
        yield: 25.0,
      },
    ],
    therapeuticProperties: [
      {
        property: 'Wound healing',
        description: 'Promotes tissue regeneration',
        evidence: 'Clinical studies supporting',
      },
      {
        property: 'Anti-inflammatory',
        description: 'Reduces skin inflammation',
        evidence: 'Dermatologically tested',
      },
    ],
    color: '#6B8E23',
    toxicity: 'Internal use requires caution',
  },
];
