import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CartItem {
  quantity: number;
  price: number;
  part_id?: number;
  drone_id?: number;
  image: string;
  name: string;
}

interface LoadingState {
  detail: CartItem[] | null;
}

const initialState: LoadingState = {
  detail: null,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Action to add an item to cart
    addItemToCart: (state, action: PayloadAction<CartItem>) => {
      const newItem = action.payload;

      // If cart is empty, initialize with new item
      if (!state.detail) {
        state.detail = [{ ...newItem }];
        return;
      }

      // Check if item already exists
      const existingItemIndex = state.detail.findIndex((item) => {
        const key = item?.part_id ? "part_id" : "drone_id";
        return item[key] === newItem[key];
      });

      if (existingItemIndex !== -1) {
        // Update existing item
        const existingItem = state.detail[existingItemIndex];
        const updatedItem = {
          ...existingItem,
          quantity: existingItem.quantity + newItem.quantity,
          price: newItem.price, // Update with latest price
        };
        state.detail = [
          ...state.detail.slice(0, existingItemIndex),
          updatedItem,
          ...state.detail.slice(existingItemIndex + 1),
        ];
      } else {
        // Add new item
        state.detail = [...state.detail, { ...newItem }];
      }
    },

    // Action to remove an item from cart
    removeItemToCart: (state, action: PayloadAction<CartItem>) => {
      const itemToRemove = action.payload;

      if (!state.detail) {
        return; // Nothing to remove if cart is empty
      }

      // Check if item already exists
      const existingItemIndex = state.detail.findIndex((item) => {
        const key = item?.part_id ? "part_id" : "drone_id";
        return item[key] === itemToRemove[key];
      });

      if (existingItemIndex !== -1) {
        const existingItem = state.detail[existingItemIndex];
        const newQuantity = existingItem.quantity - itemToRemove.quantity;

        if (newQuantity <= 0) {
          // Remove item completely if quantity becomes 0 or negative
          state.detail = state.detail.filter((item) => {
            const key = item?.part_id ? "part_id" : "drone_id";
            return item[key] !== itemToRemove[key];
          });
        } else {
          // Update quantity
          const updatedItem = {
            ...existingItem,
            quantity: newQuantity,
          };
          state.detail = [
            ...state.detail.slice(0, existingItemIndex),
            updatedItem,
            ...state.detail.slice(existingItemIndex + 1),
          ];
        }
      }
      // If item doesn't exist, do nothing
    },

    resetCart: (state) => {
      state.detail = null;
    },
  },
});

export const { addItemToCart, removeItemToCart, resetCart } = cartSlice.actions;
export default cartSlice.reducer;
