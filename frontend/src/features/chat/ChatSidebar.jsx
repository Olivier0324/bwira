import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedChat, accessOrCreateChat } from "./chatSlice";
import { Search, Users } from "lucide-react";
import api from "../../app/api";

export default function ChatSidebar({ onOpenGroupModal }) {
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const { chats, selectedChat } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const handleSearch = async (query) => {
    setSearch(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    const { data } = await api.get(`/user?search=${query}`);
    setSearchResults(data);
  };

  const getChatTitle = (chat) => {
    if (chat.isGroupChat) return chat.chatName;
    const otherUser = chat.users?.find((u) => u._id !== user._id);
    return otherUser?.username || "Chat";
  };

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-bwira-surface border-r border-bwira-border flex flex-col h-[calc(100vh-61px)]">
      {/* Header & Group Button */}
      <div className="p-4 border-b border-bwira-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-bwira-textMain">Messages</h2>
          <button
            onClick={onOpenGroupModal}
            className="flex items-center space-x-1.5 text-xs font-semibold bg-bwira-bg hover:bg-amber-50 text-bwira-primary border border-bwira-border px-3 py-1.5 rounded-lg transition-colors"
          >
            <Users size={15} />
            <span>New Group</span>
          </button>
        </div>

        {/* User Search Bar */}
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-3 text-bwira-textMuted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search people to chat..."
            className="w-full bg-bwira-bg border border-bwira-border rounded-xl pl-9 pr-4 py-2 text-sm text-bwira-textMain focus:outline-none focus:border-bwira-primary"
          />
        </div>
      </div>

      {/* Search Results or Active Conversations */}
      <div className="flex-1 overflow-y-auto divide-y divide-bwira-border">
        {search.trim() ? (
          searchResults.length > 0 ? (
            searchResults.map((u) => (
              <button
                key={u._id}
                onClick={() => {
                  dispatch(accessOrCreateChat(u._id));
                  setSearch("");
                  setSearchResults([]);
                }}
                className="w-full text-left px-4 py-3 hover:bg-bwira-bg flex items-center space-x-3 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-bwira-primary text-white flex items-center justify-center font-bold">
                  {u.username[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-bwira-textMain">
                    {u.username}
                  </p>
                  <p className="text-xs text-bwira-textMuted">{u.email}</p>
                </div>
              </button>
            ))
          ) : (
            <p className="p-4 text-sm text-bwira-textMuted text-center">
              No users found.
            </p>
          )
        ) : (
          chats.map((chat) => {
            const title = getChatTitle(chat);
            const isActive = selectedChat?._id === chat._id;
            return (
              <button
                key={chat._id}
                onClick={() => dispatch(setSelectedChat(chat))}
                className={`w-full text-left px-4 py-3.5 flex items-center space-x-3 transition-colors ${
                  isActive ? "bg-amber-50/70" : "hover:bg-bwira-bg"
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-bwira-primary text-white flex items-center justify-center font-bold shrink-0">
                  {title[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <p className="text-sm font-semibold text-bwira-textMain truncate">
                      {title}
                    </p>
                  </div>
                  <p className="text-xs text-bwira-textMuted truncate mt-0.5">
                    {chat.latestMessage
                      ? chat.latestMessage.messageType === "voice"
                        ? "🎤 Voice note"
                        : chat.latestMessage.content
                      : "Start a conversation"}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
