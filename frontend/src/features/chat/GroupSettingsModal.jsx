import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchChats, setSelectedChat } from "./chatSlice";
import { X, UserPlus, Trash2, Check } from "lucide-react";
import api from "../../app/api";

export default function GroupSettingsModal({ isOpen, onClose, chat }) {
  const [newName, setNewName] = useState(chat?.chatName || "");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  if (!isOpen || !chat || !chat.isGroupChat) return null;

  const isAdmin =
    chat.groupAdmin?._id === user._id || chat.groupAdmin === user._id;

  const handleRename = async (e) => {
    e.preventDefault();
    if (!newName.trim() || newName === chat.chatName) return;
    setLoading(true);
    try {
      const { data } = await api.put("/chat/rename", {
        chatId: chat._id,
        chatName: newName,
      });
      dispatch(setSelectedChat(data));
      dispatch(fetchChats());
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query) => {
    setSearch(query);
    if (!query.trim()) return setResults([]);
    const { data } = await api.get(`/user?search=${query}`);
    setResults(data);
  };

  const handleAddUser = async (userToAdd) => {
    if (chat.users.some((u) => u._id === userToAdd._id)) return;
    setLoading(true);
    try {
      const { data } = await api.put("/chat/groupadd", {
        chatId: chat._id,
        userId: userToAdd._id,
      });
      dispatch(setSelectedChat(data));
      dispatch(fetchChats());
      setSearch("");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveUser = async (userIdToRemove) => {
    setLoading(true);
    try {
      const { data } = await api.put("/chat/groupremove", {
        chatId: chat._id,
        userId: userIdToRemove,
      });
      // If current user left the group, clear selectedChat
      if (userIdToRemove === user._id) {
        dispatch(setSelectedChat(null));
        onClose();
      } else {
        dispatch(setSelectedChat(data));
      }
      dispatch(fetchChats());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-bwira-surface border border-bwira-border rounded-2xl w-full max-w-md p-6 space-y-5">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-bwira-border pb-3">
          <h3 className="text-lg font-bold text-bwira-textMain">
            Group Settings
          </h3>
          <button
            onClick={onClose}
            className="text-bwira-textMuted hover:text-bwira-textMain"
          >
            <X size={20} />
          </button>
        </div>

        {/* Rename Group */}
        <form onSubmit={handleRename} className="space-y-2">
          <label className="block text-xs font-semibold text-bwira-textMuted uppercase">
            Group Name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 bg-bwira-bg border border-bwira-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-bwira-primary"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-bwira-primary hover:bg-bwira-primaryHover text-white px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-1"
            >
              <Check size={16} />
              <span>Save</span>
            </button>
          </div>
        </form>

        {/* Current Members List */}
        <div>
          <label className="block text-xs font-semibold text-bwira-textMuted uppercase mb-2">
            Members ({chat.users?.length || 0})
          </label>
          <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
            {chat.users?.map((member) => (
              <div
                key={member._id}
                className="flex items-center justify-between bg-bwira-bg px-3 py-2 rounded-xl text-sm"
              >
                <div>
                  <span className="font-medium text-bwira-textMain">
                    {member.username}
                  </span>
                  {(chat.groupAdmin?._id === member._id ||
                    chat.groupAdmin === member._id) && (
                    <span className="ml-2 text-[10px] bg-amber-100 text-bwira-primary font-bold px-2 py-0.5 rounded">
                      Admin
                    </span>
                  )}
                </div>
                {(isAdmin || member._id === user._id) && (
                  <button
                    onClick={() => handleRemoveUser(member._id)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title={
                      member._id === user._id ? "Leave group" : "Remove member"
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Add New Member (Admin Only) */}
        {isAdmin && (
          <div className="space-y-2 pt-2 border-t border-bwira-border">
            <label className="block text-xs font-semibold text-bwira-textMuted uppercase">
              Add Members
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search user by name or email..."
              className="w-full bg-bwira-bg border border-bwira-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-bwira-primary"
            />
            {results.length > 0 && (
              <div className="max-h-32 overflow-y-auto border border-bwira-border rounded-xl divide-y divide-bwira-border">
                {results.map((u) => (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => handleAddUser(u)}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-bwira-bg text-left"
                  >
                    <span>{u.username}</span>
                    <UserPlus size={15} className="text-bwira-primary" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
