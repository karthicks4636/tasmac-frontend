
import reducer from "./reducer";
import thunk from "redux-thunk";
import { configureStore, getDefaultMiddleware } from "@reduxjs/toolkit";
import filterReducer from "./filterReducer";

const middleware = [...getDefaultMiddleware(), thunk];

const store = configureStore({
  reducer: reducer,
  middleware: middleware,
  devTools: process.env.NODE_ENV !== "production", // Enable Redux DevTools in development
});

export default store;

// export const filterStore = configureStore({
//   reducer: filterReducer,
//   middleware: [thunk], // Pass the middleware as an array
// });
