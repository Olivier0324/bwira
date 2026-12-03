import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { fetchChats } from "./chatSlice";
import { X } from "lucide-react";
import api from "../../app/api";

export default function GroupModal({ isOpen, onClose }) {
  const [groupName, setGroupName] = useState("");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const dispatch = useDispatch();

  if (!isOpen) return null;

  const handleSearch = async (q) => {
    setSearch(q);
    if (!q.trim()) return setResults([]);
    const { data } = await api.get(`/user?search=${q}`);
    setResults(data);
  };

  const toggleUser = (user) => {
    if (selectedUsers.some((u) => u._id === user._id)) {
      setSelectedUsers(selectedUsers.filter((u) => u._id !== user._id));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName || selectedUsers.length < 2) return;
    await api.post("/chat/group", {
      name: groupName,
      users: JSON.stringify(selectedUsers.map((u) => u._id)),
    });
    dispatch(fetchChats());
    setGroupName("");
    setSelectedUsers([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-bwira-surface border border-bwira-border rounded-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-bwira-textMain">
            Create Group Chat
          </h3>
          <button
            onClick={onClose}
            className="text-bwira-textMuted hover:text-bwira-textMain"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleCreateGroup} className="space-y-4">
          <input
            type="text"
            required
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Group name (e.g. Kigali Builders)"
            className="w-full bg-bwira-bg border border-bwira-border rounded-xl px-4 py-2.5 text-sm"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Add at least 2 members..."
            className="w-full bg-bwira-bg border border-bwira-border rounded-xl px-4 py-2.5 text-sm"
          />

          {/* Selected User Chips */}
          <div className="flex flex-wrap gap-2">
            {selectedUsers.map((u) => (
              <span
                key={u._id}
                onClick={() => toggleUser(u)}
                className="bg-amber-100 text-bwira-primary text-xs font-semibold px-2.5 py-1 rounded-lg cursor-pointer"
              >
                {u.username} ×
              </span>
            ))}
          </div>

          {/* Search Matches */}
          <div className="max-h-36 overflow-y-auto space-y-1">
            {results.map((u) => (
              <div
                key={u._id}
                onClick={() => toggleUser(u)}
                className="p-2 hover:bg-bwira-bg rounded-lg text-sm cursor-pointer flex justify-between"
              >
                <span>{u.username}</span>
                <span className="text-xs text-bwira-textMuted">{u.email}</span>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full bg-bwira-primary hover:bg-bwira-primaryHover text-white font-semibold py-2.5 rounded-xl text-sm"
          >
            Create Group
          </button>
        </form>
      </div>
    </div>
  );
}
