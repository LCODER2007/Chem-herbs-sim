import type { Equipment } from '../types';

export const LAB_EQUIPMENT: Equipment[] = [
  {
    id: 'beaker-500',
    name: 'Beaker 500mL',
    type: 'beaker',
    specifications: {
      dimensions: { width: 8.5, height: 10.5, depth: 8.5 },
      material: 'Borosilicate glass',
      maxTemperature: 500,
    },
    physicsProperties: {
      mass: 0.3,
      friction: 0.4,
    },
    interactions: ['pour', 'stir', 'heat', 'mix'],
    capacity: 500,
    precision: 10,
    color: '#E8F5FF',
  },
  {
    id: 'flask-round-1000',
    name: 'Round Bottom Flask 1L',
    type: 'flask',
    specifications: {
      dimensions: { width: 12, height: 15, depth: 12 },
      material: 'Borosilicate glass',
      maxTemperature: 500,
    },
    physicsProperties: {
      mass: 0.5,
      friction: 0.35,
    },
    interactions: ['heat', 'distill', 'react', 'mix'],
    capacity: 1000,
    precision: 20,
    color: '#E1F5FF',
  },
  {
    id: 'burette-50',
    name: 'Burette 50mL',
    type: 'burette',
    specifications: {
      dimensions: { width: 2.5, height: 50, depth: 2.5 },
      material: 'Borosilicate glass',
      maxTemperature: 400,
    },
    physicsProperties: {
      mass: 0.15,
      friction: 0.3,
    },
    interactions: ['dispense', 'titrate'],
    capacity: 50,
    precision: 0.05,
    color: '#B3E5FC',
  },
  {
    id: 'stirrer-glass',
    name: 'Glass Stirrer',
    type: 'stirrer',
    specifications: {
      dimensions: { width: 0.8, height: 30, depth: 0.8 },
      material: 'Borosilicate glass',
      maxTemperature: 500,
    },
    physicsProperties: {
      mass: 0.1,
      friction: 0.5,
    },
    interactions: ['stir', 'mix'],
    color: '#FFFFFF',
  },
  {
    id: 'thermometer-digital',
    name: 'Digital Thermometer',
    type: 'thermometer',
    specifications: {
      dimensions: { width: 2, height: 25, depth: 1 },
      material: 'Plastic and glass',
      maxTemperature: 200,
    },
    physicsProperties: {
      mass: 0.05,
      friction: 0.3,
    },
    interactions: ['measure', 'monitor'],
    operatingRange: {
      minTemperature: -50,
      maxTemperature: 200,
      minPressure: 0.8,
      maxPressure: 1.2,
    },
    color: '#F0F4C3',
  },
  {
    id: 'pipette-10',
    name: 'Pipette 10mL',
    type: 'pipette',
    specifications: {
      dimensions: { width: 1.5, height: 25, depth: 1.5 },
      material: 'Borosilicate glass',
      maxTemperature: 450,
    },
    physicsProperties: {
      mass: 0.08,
      friction: 0.25,
    },
    interactions: ['dispense', 'measure', 'transfer'],
    capacity: 10,
    precision: 0.1,
    color: '#E0F2F1',
  },
  {
    id: 'funnel-glass',
    name: 'Glass Funnel',
    type: 'funnel',
    specifications: {
      dimensions: { width: 10, height: 12, depth: 10 },
      material: 'Borosilicate glass',
      maxTemperature: 500,
    },
    physicsProperties: {
      mass: 0.12,
      friction: 0.4,
    },
    interactions: ['pour', 'transfer', 'filter'],
    color: '#E8F5FF',
  },
  {
    id: 'filter-paper',
    name: 'Filter Paper',
    type: 'separator',
    specifications: {
      dimensions: { width: 24, height: 24, depth: 0.1 },
      material: 'Cellulose',
      maxTemperature: 150,
    },
    physicsProperties: {
      mass: 0.01,
      friction: 0.8,
    },
    interactions: ['filter', 'separate'],
    color: '#FFFDE7',
  },
  {
    id: 'heater-mantle',
    name: 'Heating Mantle',
    type: 'reactor',
    specifications: {
      dimensions: { width: 12, height: 15, depth: 12 },
      material: 'Ceramic and metal',
      maxTemperature: 400,
    },
    physicsProperties: {
      mass: 2.0,
      friction: 0.6,
    },
    interactions: ['heat'],
    operatingRange: {
      minTemperature: 20,
      maxTemperature: 400,
      minPressure: 0.8,
      maxPressure: 1.2,
    },
    color: '#FFE0B2',
  },
  {
    id: 'condenser-liebig',
    name: 'Liebig Condenser',
    type: 'condenser',
    specifications: {
      dimensions: { width: 4, height: 25, depth: 4 },
      material: 'Borosilicate glass',
      maxTemperature: 500,
    },
    physicsProperties: {
      mass: 0.3,
      friction: 0.35,
    },
    interactions: ['condense', 'cool'],
    color: '#E0F2F1',
  },
];
