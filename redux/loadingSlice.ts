import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface LoadingState {
  status: boolean;
}

const initialState: LoadingState = {
  status: false,
};

const loadingSlice = createSlice({
  name: "loading",
  initialState,
  reducers: {
    setLoadingState: (state, action: PayloadAction<boolean>) => {
      state.status = action.payload;
    },
  },
});

export const { setLoadingState } = loadingSlice.actions;
export default loadingSlice.reducer;
