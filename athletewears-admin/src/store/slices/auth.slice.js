import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: localStorage.getItem("admin_token"),
  isAuthenticated: !!localStorage.getItem("admin_token"),
};

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (state, action) => {
      state.token = action.payload.token;
      state.isAuthenticated = true;
      localStorage.setItem("admin_token", action.payload.token);
    },
    logout: (state) => {
      localStorage.removeItem("admin_token");
      state.token = null;
      state.isAuthenticated = false;
    },
  },
});

export const { loginSuccess, logout } = slice.actions;
export default slice.reducer;
