import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import chatReducer from "../features/chat/chatSlice";
import postReducer from "../features/feed/postSlice";
import statusReducer from "../features/status/statusSlice";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        chat: chatReducer,
        posts: postReducer,
        status: statusReducer,
    },
});