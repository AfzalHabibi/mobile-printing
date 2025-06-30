import { configureStore } from "@reduxjs/toolkit";
import logger from "redux-logger";
import loadingSlice from "./loadingSlice";
import userDataSlice from "./userDataSlice";
import cartSlice from "./cartSlice";
import listingSlice from "./listingSlice";

const middleware = (getDefaultMiddleware: any) => {
  if ("development" === "development") {
    //return getDefaultMiddleware().concat(logger);
  }
  return getDefaultMiddleware();
};

const store = configureStore({
  reducer: {
    loading: loadingSlice,
    userData: userDataSlice,
    cart: cartSlice,
    listing: listingSlice,
  },
  middleware,
});

export default store;
