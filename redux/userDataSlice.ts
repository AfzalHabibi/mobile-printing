import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface LoadingState {
  data: object | null;
}

const initialState: LoadingState = {
  data: null,
};

const userDataSlice = createSlice({
  name: "userData",
  initialState,
  reducers: {
    setUserData: (state, action: PayloadAction<object | null>) => {
      state.data = action.payload;
    },
  },
});

export const { setUserData } = userDataSlice.actions;
export default userDataSlice.reducer;
