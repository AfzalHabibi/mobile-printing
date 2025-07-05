import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PrinterSlice {
  printerId: string | null;
  paperWidth: number | null;
  textAlignment: 'left' | 'center' | 'right' | null;
  error: string | null;
}

const initialState: PrinterSlice = {
  printerId: null,
  paperWidth: null,
  textAlignment: null,
  error: null,
};

const printerSlice = createSlice({
  name: 'printer',
  initialState,
  reducers: {
    setPrinterId: (state, action: PayloadAction<string>) => {
      state.printerId = action.payload;
      state.error = null;
    },
    setPaperWidth: (state, action: PayloadAction<number>) => {
      state.paperWidth = action.payload;
      state.error = null;
    },
    setTextAlignment: (state, action: PayloadAction<'left' | 'center' | 'right'>) => {
      state.textAlignment = action.payload;
      state.error = null;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
    },
  },
});

export const { setPrinterId, setPaperWidth, setTextAlignment, setError } = printerSlice.actions;
export default printerSlice.reducer;