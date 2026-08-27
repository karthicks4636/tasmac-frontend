
import reducer from "./reducer";
import thunk from "redux-thunk";
import { configureStore } from "@reduxjs/toolkit";
import filterReducer from "./filterReducer";

const filterStore = configureStore({
  reducer: filterReducer,
  middleware: [thunk], // Pass the middleware as an array
});

export default filterStore;