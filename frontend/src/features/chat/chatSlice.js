import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../app/api";

export const fetchChats = createAsyncThunk("chat/fetchChats", async () => {
    const { data } = await api.get("/chat");
    return data;
});

export const accessOrCreateChat = createAsyncThunk("chat/accessChat", async (userId) => {
    const { data } = await api.post("/chat", { userId });
    return data;
});

export const fetchMessages = createAsyncThunk("chat/fetchMessages", async (chatId) => {
    const { data } = await api.get(`/message/${chatId}`);
    return data;
});

const chatSlice = createSlice({
    name: "chat",
    initialState: {
        chats: [],
        selectedChat: null,
        messages: [],
        loading: false,
    },
    reducers: {
        setSelectedChat: (state, action) => {
            state.selectedChat = action.payload;
        },
        addRealtimeMessage: (state, action) => {
            if (state.selectedChat?._id === action.payload.chat._id) {
                state.messages.push(action.payload);
            }
            const idx = state.chats.findIndex((c) => c._id === action.payload.chat._id);
            if (idx !== -1) {
                state.chats[idx].latestMessage = action.payload;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchChats.fulfilled, (state, action) => {
                state.chats = action.payload;
            })
            .addCase(accessOrCreateChat.fulfilled, (state, action) => {
                if (!state.chats.find((c) => c._id === action.payload._id)) {
                    state.chats.unshift(action.payload);
                }
                state.selectedChat = action.payload;
            })
            .addCase(fetchMessages.fulfilled, (state, action) => {
                state.messages = action.payload;
            });
    },
});

export const { setSelectedChat, addRealtimeMessage } = chatSlice.actions;
export default chatSlice.reducer;