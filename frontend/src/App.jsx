import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { io } from "socket.io-client";
import AuthPage from "./features/auth/AuthPage";
import Navbar from "./components/Navbar";
import ChatSidebar from "./features/chat/ChatSidebar";
import ChatWindow from "./features/chat/ChatWindow";
import GroupModal from "./features/chat/GroupModal";
import Feed from "./features/feed/Feed";
import StatusViewer from "./features/status/StatusViewer";
import {
  fetchChats,
  fetchMessages,
  addRealtimeMessage,
} from "./features/chat/chatSlice";

const socket = io("http://localhost:5000");

export default function App() {
  const { user } = useSelector((state) => state.auth);
  const { selectedChat, messages } = useSelector((state) => state.chat);
  const [activeTab, setActiveTab] = useState("chats");
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!user) return;
    socket.emit("setup", user);
    dispatch(fetchChats());

    socket.on("message_received", (newMessage) => {
      dispatch(addRealtimeMessage(newMessage));
    });

    return () => {
      socket.off("message_received");
    };
  }, [user, dispatch]);

  useEffect(() => {
    if (selectedChat) {
      socket.emit("join_chat", selectedChat._id);
      dispatch(fetchMessages(selectedChat._id));
    }
  }, [selectedChat, dispatch]);

  const handleSendMessage = ({ content, messageType }) => {
    if (!selectedChat) return;
    const msgData = {
      senderId: user._id,
      content,
      chatId: selectedChat._id,
      messageType,
    };
    socket.emit("new_message", msgData);
    dispatch(
      addRealtimeMessage({
        sender: user,
        content,
        chat: selectedChat,
        messageType,
      }),
    );
  };

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-bwira-bg text-bwira-textMain flex flex-col">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === "chats" && (
        <main className="flex-1 flex overflow-hidden">
          <ChatSidebar onOpenGroupModal={() => setIsGroupModalOpen(true)} />
          <ChatWindow
            selectedChat={
              selectedChat ? { ...selectedChat, currentUserId: user._id } : null
            }
            messages={messages}
            onSendMessage={handleSendMessage}
          />
          <GroupModal
            isOpen={isGroupModalOpen}
            onClose={() => setIsGroupModalOpen(false)}
          />
        </main>
      )}

      {activeTab === "feed" && <Feed />}
      {activeTab === "statuses" && <StatusViewer />}
    </div>
  );
}
