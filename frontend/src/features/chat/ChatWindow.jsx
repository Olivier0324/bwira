import React, { useState, useRef } from "react";
import {
  Send,
  Mic,
  Square,
  Paperclip,
  Image as ImageIcon,
  CheckCheck,
  Settings,
  FileText,
  X,
} from "lucide-react";
import api from "../../app/api";
import GroupSettingsModal from "./GroupSettingsModal";

export default function ChatWindow({ selectedChat, messages, onSendMessage }) {
  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // 1. Send Text Message
  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage({ content: text, messageType: "text" });
    setText("");
  };

  // 2. Handle File or Image Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const { data } = await api.post("/upload", formData);
      onSendMessage({
        content: data.url,
        messageType: data.fileType, // "image" or "file"
      });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to upload file.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  // 3. Start Voice Recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });
        const audioFile = new File([audioBlob], `voice-${Date.now()}.webm`, {
          type: "audio/webm",
        });

        setUploading(true);
        try {
          const formData = new FormData();
          formData.append("file", audioFile);
          const { data } = await api.post("/upload", formData);
          onSendMessage({ content: data.url, messageType: "voice" });
        } catch (err) {
          alert("Failed to send voice note.");
        } finally {
          setUploading(false);
        }

        // Stop all microphone tracks so browser mic icon turns off
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Microphone access denied or unavailable.");
    }
  };

  // 4. Stop & Send Voice Recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // 5. Cancel Voice Recording
  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.onstop = null; // Prevent upload
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((t) => t.stop());
      setIsRecording(false);
    }
  };

  if (!selectedChat) {
    return (
      <div className="flex-1 flex items-center justify-center bg-bwira-bg p-6 text-center text-bwira-textMuted">
        <div>
          <h3 className="text-lg font-semibold text-bwira-textMain mb-1">
            Welcome to Bwira
          </h3>
          <p className="text-sm">
            Select a conversation from the sidebar to start chatting.
          </p>
        </div>
      </div>
    );
  }

  // Display proper title for 1-on-1 vs Group chat
  const otherUser = !selectedChat.isGroupChat
    ? selectedChat.users?.find((u) => u._id !== selectedChat.currentUserId)
    : null;
  const headerTitle = selectedChat.isGroupChat
    ? selectedChat.chatName
    : otherUser?.username || "Conversation";

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-61px)] bg-bwira-bg">
      {/* Chat Header */}
      <div className="px-6 py-3 bg-bwira-surface border-b border-bwira-border flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-bwira-primary text-white rounded-full flex items-center justify-center font-bold">
            {headerTitle?.[0]?.toUpperCase() || "C"}
          </div>
          <div>
            <h2 className="font-semibold text-bwira-textMain">{headerTitle}</h2>
            <span className="text-xs text-bwira-online font-medium flex items-center">
              {selectedChat.isGroupChat ? (
                <span className="text-bwira-textMuted">
                  {selectedChat.users?.length} members
                </span>
              ) : (
                <>
                  <span className="w-2 h-2 bg-bwira-online rounded-full inline-block mr-1"></span>{" "}
                  Active now
                </>
              )}
            </span>
          </div>
        </div>

        {/* Group Settings Button */}
        {selectedChat.isGroupChat && (
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-bwira-bg hover:bg-amber-50 border border-bwira-border text-xs font-semibold text-bwira-textMain transition-colors"
          >
            <Settings size={15} className="text-bwira-primary" />
            <span>Manage Group</span>
          </button>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg, index) => {
          const isMe = msg.sender?._id === selectedChat.currentUserId;
          return (
            <div
              key={index}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              {/* Show sender name in group chats */}
              {selectedChat.isGroupChat && !isMe && (
                <span className="text-[11px] font-semibold text-bwira-textMuted mb-1 ml-1">
                  {msg.sender?.username}
                </span>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[65%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                  isMe
                    ? "bg-bwira-bubbleMe text-bwira-textMain rounded-br-none border border-amber-200"
                    : "bg-bwira-surface text-bwira-textMain rounded-bl-none border border-bwira-border"
                }`}
              >
                {/* Render Message by Type */}
                {msg.messageType === "voice" ? (
                  <audio
                    controls
                    src={msg.content}
                    className="h-9 max-w-[240px] sm:max-w-[280px]"
                  />
                ) : msg.messageType === "image" ? (
                  <img
                    src={msg.content}
                    alt="Shared media"
                    className="max-h-64 rounded-xl object-cover border border-bwira-border"
                  />
                ) : msg.messageType === "file" ? (
                  <a
                    href={msg.content}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center space-x-2 text-bwira-primary font-semibold underline"
                  >
                    <FileText size={18} />
                    <span>Download Attachment</span>
                  </a>
                ) : (
                  <p className="leading-relaxed">{msg.content}</p>
                )}

                <div className="flex items-center justify-end space-x-1 mt-1">
                  <span className="text-[10px] text-bwira-textMuted">
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Just now"}
                  </span>
                  {isMe && (
                    <CheckCheck size={14} className="text-bwira-primary" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".pdf,.doc,.docx,.txt"
        onChange={handleFileUpload}
        className="hidden"
      />
      <input
        type="file"
        ref={imageInputRef}
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Chat Input Bar */}
      {isRecording ? (
        <div className="p-3 sm:p-4 bg-red-50 border-t border-red-200 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-red-600 font-semibold text-sm">
            <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></span>
            <span>Recording voice note...</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={cancelRecording}
              className="p-2 text-bwira-textMuted hover:text-red-600 rounded-xl"
              title="Cancel"
            >
              <X size={20} />
            </button>
            <button
              type="button"
              onClick={stopRecording}
              className="flex items-center space-x-1.5 bg-bwira-primary hover:bg-bwira-primaryHover text-white px-4 py-2 rounded-xl text-sm font-semibold"
            >
              <Square size={14} fill="currentColor" />
              <span>Send Voice</span>
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSend}
          className="p-3 sm:p-4 bg-bwira-surface border-t border-bwira-border flex items-center space-x-2"
        >
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 text-bwira-textMuted hover:text-bwira-primary hover:bg-bwira-bg rounded-xl transition-colors"
            title="Attach Document"
          >
            <Paperclip size={20} />
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => imageInputRef.current?.click()}
            className="p-2.5 text-bwira-textMuted hover:text-bwira-primary hover:bg-bwira-bg rounded-xl transition-colors"
            title="Send Image"
          >
            <ImageIcon size={20} />
          </button>

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              uploading ? "Uploading attachment..." : "Type your message..."
            }
            disabled={uploading}
            className="flex-1 bg-bwira-bg border border-bwira-border rounded-xl px-4 py-2.5 text-sm text-bwira-textMain focus:outline-none focus:border-bwira-primary transition-colors"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={startRecording}
            className="p-2.5 text-bwira-textMuted hover:text-bwira-primary hover:bg-bwira-bg rounded-xl transition-colors"
            title="Record Voice Note"
          >
            <Mic size={20} />
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="bg-bwira-primary hover:bg-bwira-primaryHover text-white p-2.5 rounded-xl transition-colors shadow-sm"
          >
            <Send size={18} />
          </button>
        </form>
      )}

      {/* Group Settings Modal */}
      <GroupSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        chat={selectedChat}
      />
    </div>
  );
}
