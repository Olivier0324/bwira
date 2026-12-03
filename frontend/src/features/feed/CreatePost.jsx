import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { createPost } from "./postSlice";
import { Image as ImageIcon, Send } from "lucide-react";
import api from "../../app/api";

export default function CreatePost() {
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [posting, setPosting] = useState(false);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);

    try {
      let mediaUrl = "";
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const { data } = await api.post("/upload", formData);
        mediaUrl = data.url;
      }

      await dispatch(createPost({ content, mediaUrl }));
      setContent("");
      setFile(null);
    } finally {
      setPosting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-bwira-surface border border-bwira-border rounded-2xl p-4 mb-6 shadow-sm"
    >
      <textarea
        rows="3"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share something inspiring with the Bwira community..."
        className="w-full bg-bwira-bg border border-bwira-border rounded-xl p-3 text-sm text-bwira-textMain focus:outline-none focus:border-bwira-primary resize-none"
      />
      <div className="flex items-center justify-between mt-3">
        <label className="flex items-center space-x-2 text-xs font-medium text-bwira-textMuted hover:text-bwira-primary cursor-pointer">
          <ImageIcon size={18} />
          <span>{file ? file.name : "Attach Photo"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
          />
        </label>

        <button
          type="submit"
          disabled={posting}
          className="flex items-center space-x-1.5 bg-bwira-primary hover:bg-bwira-primaryHover text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          <Send size={15} />
          <span>{posting ? "Posting..." : "Post"}</span>
        </button>
      </div>
    </form>
  );
}
