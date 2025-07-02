import { createSlice } from '@reduxjs/toolkit';
import { InventoryItem } from '../../types';

interface InventoryState {
  items: InventoryItem[];
  selectedItem: InventoryItem | null;
  serialNumbers: any[];
  error: string | null;
}

const initialState: InventoryState = {
  items: [],
  selectedItem: null,
  serialNumbers: [],
  error: null,
};

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setInventory: (state, action) => {
      state.items = action.payload;
      state.error = null;
    },
    setSelectedItem: (state, action) => {
      state.selectedItem = action.payload;
    },
    setSerialNumbers: (state, action) => {
      state.serialNumbers = action.payload;
      state.error = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setInventory, setSelectedItem, setSerialNumbers, setError } = inventorySlice.actions;
export default inventorySlice.reducer;