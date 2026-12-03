import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchStatuses, createStatus } from "./statusSlice";
import { Plus } from "lucide-react";
import api from "../../app/api";

export default function StatusViewer() {
  const dispatch = useDispatch();
  const { items: statuses } = useSelector((state) => state.status);
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    dispatch(fetchStatuses());
  }, [dispatch]);

  const handleUploadStatus = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/upload", formData);

      await dispatch(createStatus({ mediaUrl: data.url, caption }));
      setFile(null);
      setCaption("");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      {/* Create Status Form */}
      <form
        onSubmit={handleUploadStatus}
        className="bg-bwira-surface border border-bwira-border rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-3 items-center"
      >
        <label className="flex items-center space-x-2 bg-bwira-bg border border-bwira-border px-4 py-2 rounded-xl text-sm font-medium cursor-pointer w-full sm:w-auto justify-center">
          <Plus size={18} className="text-bwira-primary" />
          <span>{file ? file.name : "Choose Status Photo"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
          />
        </label>

        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Add a caption (expires in 24h)..."
          className="flex-1 w-full bg-bwira-bg border border-bwira-border rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-bwira-primary"
        />

        <button
          type="submit"
          disabled={!file || uploading}
          className="w-full sm:w-auto bg-bwira-primary hover:bg-bwira-primaryHover text-white font-semibold px-5 py-2 rounded-xl text-sm disabled:opacity-50"
        >
          {uploading ? "Sharing..." : "Share Status"}
        </button>
      </form>

      {/* Active Statuses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {statuses.map((st) => (
          <div
            key={st._id}
            className="bg-bwira-surface border border-bwira-border rounded-2xl overflow-hidden shadow-sm flex flex-col"
          >
            <img
              src={st.mediaUrl}
              alt="Status"
              className="w-full h-64 object-cover"
            />
            <div className="p-3">
              <div className="flex items-center space-x-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-bwira-online"></span>
                <p className="text-xs font-bold text-bwira-textMain">
                  {st.user?.username}
                </p>
              </div>
              {st.caption && (
                <p className="text-sm text-bwira-textMain">{st.caption}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
