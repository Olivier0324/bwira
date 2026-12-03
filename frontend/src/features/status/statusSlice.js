import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../app/api";

export const fetchStatuses = createAsyncThunk("status/fetchStatuses", async () => {
    const { data } = await api.get("/status");
    return data;
});

export const createStatus = createAsyncThunk("status/createStatus", async (statusData) => {
    const { data } = await api.post("/status", statusData);
    return data;
});

const statusSlice = createSlice({
    name: "status",
    initialState: { items: [] },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchStatuses.fulfilled, (state, action) => {
                state.items = action.payload;
            })
            .addCase(createStatus.fulfilled, (state, action) => {
                state.items.unshift(action.payload);
            });
    },
});

export default statusSlice.reducer;