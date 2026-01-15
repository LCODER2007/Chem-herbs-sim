import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { LabState, Workstation, EnvironmentalState, ExperimentSession } from '../../types';

const initialState: LabState = {
  activeWorkstation: null,
  workstations: [],
  environmentalConditions: {
    temperature: 25,
    pressure: 101.325,
    humidity: 50,
    lightIntensity: 100,
    atmosphere: 'air',
  },
  currentExperiment: null,
  experiments: [],
};

export const labSlice = createSlice({
  name: 'lab',
  initialState,
  reducers: {
    setActiveWorkstation: (state, action: PayloadAction<string>) => {
      state.activeWorkstation = action.payload;
    },
    addWorkstation: (state, action: PayloadAction<Workstation>) => {
      state.workstations.push(action.payload);
    },
    updateEnvironmentalConditions: (state, action: PayloadAction<Partial<EnvironmentalState>>) => {
      state.environmentalConditions = { ...state.environmentalConditions, ...action.payload };
    },
    setCurrentExperiment: (state, action: PayloadAction<ExperimentSession | null>) => {
      state.currentExperiment = action.payload;
    },
    addExperiment: (state, action: PayloadAction<ExperimentSession>) => {
      state.experiments.push(action.payload);
    },
    removeWorkstation: (state, action: PayloadAction<string>) => {
      state.workstations = state.workstations.filter(w => w.id !== action.payload);
    },
  },
});

export const labReducer = labSlice.reducer;
export const {
  setActiveWorkstation,
  addWorkstation,
  updateEnvironmentalConditions,
  setCurrentExperiment,
  addExperiment,
  removeWorkstation,
} = labSlice.actions;
