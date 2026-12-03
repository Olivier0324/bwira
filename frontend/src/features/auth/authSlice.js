import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    user: JSON.parse(localStorage.getItem("bwira_user")) || null,
    token: localStorage.getItem("bwira_token") || null,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setCredentials: (state, action) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            localStorage.setItem("bwira_user", JSON.stringify(action.payload.user));
            localStorage.setItem("bwira_token", action.payload.token);
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            localStorage.removeItem("bwira_user");
            localStorage.removeItem("bwira_token");
        },
    },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;