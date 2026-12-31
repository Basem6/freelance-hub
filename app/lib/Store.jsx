import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./Features/authSlice";
import showReducer from "./Features/showSlice";
import technicalDataReducer from "./Features/technicalData";
import searchReducer from "./Features/searchSlice";

export const store = configureStore({
reducer: {
    auth: authReducer,
    show: showReducer,
    technicalData: technicalDataReducer,
    search: searchReducer,
},
});
