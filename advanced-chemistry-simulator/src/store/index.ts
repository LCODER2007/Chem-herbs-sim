import { configureStore } from '@reduxjs/toolkit';
import { labReducer } from './slices/labSlice';
import { databaseReducer } from './slices/databaseSlice';
import { uiReducer } from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    lab: labReducer,
    database: databaseReducer,
    ui: uiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
