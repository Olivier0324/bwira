import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../app/api";

export const fetchPosts = createAsyncThunk("posts/fetchPosts", async () => {
    const { data } = await api.get("/posts");
    return data;
});

export const createPost = createAsyncThunk("posts/createPost", async (postData) => {
    const { data } = await api.post("/posts", postData);
    return data;
});

export const toggleLike = createAsyncThunk("posts/toggleLike", async (postId) => {
    const { data } = await api.put(`/posts/${postId}/like`);
    return { postId, likes: data };
});

export const addComment = createAsyncThunk("posts/addComment", async ({ postId, text }) => {
    const { data } = await api.post(`/posts/${postId}/comment`, { text });
    return { postId, comments: data };
});

const postSlice = createSlice({
    name: "posts",
    initialState: { items: [], loading: false },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPosts.fulfilled, (state, action) => {
                state.items = action.payload;
            })
            .addCase(createPost.fulfilled, (state, action) => {
                state.items.unshift(action.payload);
            })
            .addCase(toggleLike.fulfilled, (state, action) => {
                const post = state.items.find((p) => p._id === action.payload.postId);
                if (post) post.likes = action.payload.likes;
            })
            .addCase(addComment.fulfilled, (state, action) => {
                const post = state.items.find((p) => p._id === action.payload.postId);
                if (post) post.comments = action.payload.comments;
            });
    },
});

export default postSlice.reducer;