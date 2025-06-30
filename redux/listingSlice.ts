import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface listingState {
  units: null | Array<any>[];
  items: null | Array<any>[];
  users?: null | Array<any>[];
  status: null | Array<{ id: string; name: string }>;
  priority: null | Array<{ id: string; name: string }>;
  failure: null | Array<{ id: string; name: string }>;
  itemStatus: null | Array<{ id: string; name: string }>;
}

const initialState: listingState = {
  units: null,
  items: null,
  users: null,
  itemStatus: [
    { id: "Needed", name: "Needed" },
    { id: "Allocated", name: "Allocated" },
    { id: "Used", name: "Used" },
  ],
  status: [
    { id: "Draft", name: "Draft" },
    { id: "Processing", name: "Processing" },
    { id: "On Delivery", name: "On Delivery" },
    { id: "Delivered", name: "Delivered" },
    { id: "Received By Unit", name: "Received By Unit" },
    { id: "Cancelled", name: "Cancelled" },
  ],
  priority: [
    { id: "Low", name: "Low" },
    { id: "Normal", name: "Normal" },
    { id: "High", name: "High" },
    { id: "Urgent", name: "Urgent" },
  ],
  failure: [
    { id: "Broken", name: "Broken" },
    { id: "Wiring", name: "Wiring" },
    { id: "Display", name: "Display" },
    { id: "Connector", name: "Connector" },
    { id: "Mechanical", name: "Mechanical" },
    { id: "Other", name: "Other" },
  ],
};

const listingSlice = createSlice({
  name: "listing",
  initialState,
  reducers: {
    setListingData: (
      state,
      action: PayloadAction<{ listName: string; data: Array<any> | null }>
    ) => {
      const { listName, data } = action.payload;
      if (listName in state) {
        (state as any)[listName] = data;
      }
    },
  },
});

export const { setListingData } = listingSlice.actions;
export default listingSlice.reducer;

// dispatch(setListingData({ listName: "units", data: array }));
