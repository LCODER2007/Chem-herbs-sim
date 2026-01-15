import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { DatabaseState, Chemical, NigerianHerb, Equipment, Reaction } from '../../types';

const initialState: DatabaseState = {
  chemicals: {},
  herbs: {},
  equipment: {},
  reactions: {},
  loading: false,
  error: null,
};

export const databaseSlice = createSlice({
  name: 'database',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    addChemical: (state, action: PayloadAction<Chemical>) => {
      state.chemicals[action.payload.id] = action.payload;
    },
    addChemicals: (state, action: PayloadAction<Chemical[]>) => {
      action.payload.forEach(chem => {
        state.chemicals[chem.id] = chem;
      });
    },
    addHerb: (state, action: PayloadAction<NigerianHerb>) => {
      state.herbs[action.payload.id] = action.payload;
    },
    addHerbs: (state, action: PayloadAction<NigerianHerb[]>) => {
      action.payload.forEach(herb => {
        state.herbs[herb.id] = herb;
      });
    },
    addEquipment: (state, action: PayloadAction<Equipment>) => {
      state.equipment[action.payload.id] = action.payload;
    },
    addEquipments: (state, action: PayloadAction<Equipment[]>) => {
      action.payload.forEach(eq => {
        state.equipment[eq.id] = eq;
      });
    },
    addReaction: (state, action: PayloadAction<Reaction>) => {
      state.reactions[action.payload.id] = action.payload;
    },
    addReactions: (state, action: PayloadAction<Reaction[]>) => {
      action.payload.forEach(rx => {
        state.reactions[rx.id] = rx;
      });
    },
  },
});

export const databaseReducer = databaseSlice.reducer;
export const {
  setLoading,
  setError,
  addChemical,
  addChemicals,
  addHerb,
  addHerbs,
  addEquipment,
  addEquipments,
  addReaction,
  addReactions,
} = databaseSlice.actions;
