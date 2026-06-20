import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchChats, fetchMessages, sendMessage, setActiveChat, receiveMessage 
} from '../features/chatSlice';
import { getSocket } from '../services/socket';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { 
  Send, Paperclip, Loader2, MessageSquare, Image, File, CheckCircle2, User, HelpCircle 
} from 'lucide-react';

const ChatPage = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();

  const { userInfo } = useSelector((state) => state.auth);
  const { chats, messages, activeChat, loading } = useSelector((state) => state.chat);

  const [messageText, setMessageText] = useState('');
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  // File upload state
  const [fileUploading, setFileUploading] = useState(false);
  const fileInputRef = useRef(null);

  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    dispatch(fetchChats());
    
    // Connect socket
    const socket = getSocket();
    if (socket) {
      socketRef.current = socket;
      
      // Real-time message listener
      socket.on('message received', (newMessage) => {
        dispatch(receiveMessage(newMessage));
      });

      // Typing listeners
      socket.on('typing', () => setIsTyping(true));
      socket.on('stop typing', () => setIsTyping(false));
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.off('message received');
        socketRef.current.off('typing');
        socketRef.current.off('stop typing');
      }
    };
  }, [dispatch]);

  useEffect(() => {
    if (activeChat) {
      dispatch(fetchMessages(activeChat._id));
      if (socketRef.current) {
        socketRef.current.emit('join chat', activeChat._id);
      }
    }
  }, [activeChat, dispatch]);

  useEffect(() => {
    // Scroll to bottom on new messages
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    if (socketRef.current && activeChat) {
      socketRef.current.emit('stop typing', activeChat._id);
    }
    setTyping(false);

    try {
      const sentMessage = await dispatch(sendMessage({
        chatId: activeChat._id,
        text: messageText,
      })).unwrap();

      if (socketRef.current) {
        socketRef.current.emit('new message', sentMessage);
      }
      setMessageText('');
    } catch (err) {
      addToast('Failed to send message', 'error');
    }
  };

  const handleTyping = (e) => {
    setMessageText(e.target.value);

    if (!socketRef.current || !activeChat) return;

    if (!typing) {
      setTyping(true);
      socketRef.current.emit('typing', activeChat._id);
    }

    // Debounce stop-typing trigger
    let lastTypingTime = new Date().getTime();
    const timerLength = 3000;
    setTimeout(() => {
      const timeNow = new Date().getTime();
      const timeDiff = timeNow - lastTypingTime;
      if (timeDiff >= timerLength && typing) {
        socketRef.current.emit('stop typing', activeChat._id);
        setTyping(false);
      }
    }, timerLength);
  };

  // Upload file attachment handler
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setFileUploading(true);
    addToast('Uploading attachment...', 'info');

    try {
      const { data } = await api.post('/chats/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Submit uploaded file as chat message
      const sentMessage = await dispatch(sendMessage({
        chatId: activeChat._id,
        fileUrl: data.fileUrl,
        fileType: data.fileType
      })).unwrap();

      if (socketRef.current) {
        socketRef.current.emit('new message', sentMessage);
      }
      addToast('Attachment sent successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'File upload failed', 'error');
    } finally {
      setFileUploading(false);
    }
  };

  const getParticipantInfo = (chat) => {
    if (!chat || !chat.participants) return {};
    return chat.participants.find((p) => p._id !== userInfo?._id) || {};
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-3xl overflow-hidden shadow-sm flex h-[70vh]">
        {/* Inbox Left Sidebar */}
        <div className="w-1/3 border-r border-slate-200 dark:border-darkBorder flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-darkBorder">
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Conversations</h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-50 dark:divide-darkBorder/60">
            {chats.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No active chat threads
              </div>
            ) : (
              chats.map((chat) => {
                const otherUser = getParticipantInfo(chat);
                const isSelected = activeChat && activeChat._id === chat._id;
                return (
                  <div
                    key={chat._id}
                    onClick={() => dispatch(setActiveChat(chat))}
                    className={`p-4 cursor-pointer flex items-center gap-3 transition-colors ${
                      isSelected ? 'bg-emerald-50/50 dark:bg-slate-800/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/20'
                    }`}
                  >
                    <img
                      src={otherUser.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                      alt={otherUser.name}
                      className="h-10 w-10 rounded-xl object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {otherUser.name}
                        </span>
                        {chat.lastMessage && (
                          <span className="text-[9px] text-slate-400">
                            {new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">
                        {chat.lastMessage ? chat.lastMessage.text || '📷 Attachment' : 'No messages yet'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Conversation Right Panel */}
        <div className="flex-1 flex flex-col bg-slate-50/30 dark:bg-slate-950/20">
          {activeChat ? (
            <>
              {/* Header */}
              {(() => {
                const otherUser = getParticipantInfo(activeChat);
                return (
                  <div className="px-6 py-4 bg-white dark:bg-darkCard border-b border-slate-200 dark:border-darkBorder flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <img
                        src={otherUser.profile?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=50&q=80'}
                        alt={otherUser.name}
                        className="h-10 w-10 rounded-xl object-cover"
                      />
                      <div>
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white block">
                          {otherUser.name}
                        </span>
                        <span className="text-[10px] text-emerald-500 font-bold block">Online</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Messages Grid */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((m) => {
                  const isOwnMessage = m.sender?._id === userInfo?._id || m.sender === userInfo?._id;
                  return (
                    <div
                      key={m._id}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs sm:max-w-md p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                          isOwnMessage
                            ? 'bg-emerald-500 text-white rounded-tr-none'
                            : 'bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-tl-none text-slate-700 dark:text-slate-250'
                        }`}
                      >
                        {m.text && <p>{m.text}</p>}

                        {/* File Attachment Render */}
                        {m.fileUrl && (
                          <div className="mt-2">
                            {m.fileType === 'image' ? (
                              <a href={m.fileUrl} target="_blank" rel="noreferrer">
                                <img
                                  src={m.fileUrl}
                                  alt="Attachment"
                                  className="max-h-60 rounded-lg object-contain cursor-pointer hover:opacity-90"
                                />
                              </a>
                            ) : (
                              <a
                                href={m.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-900 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                              >
                                <File className="h-5 w-5 text-emerald-500" />
                                <span className="text-xs text-slate-700 dark:text-slate-300 font-bold truncate max-w-[150px]">
                                  View Document
                                </span>
                              </a>
                            )}
                          </div>
                        )}

                        <span className={`block text-[9px] mt-1 text-right ${isOwnMessage ? 'text-emerald-100' : 'text-slate-400'}`}>
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder p-3 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-1">
                      <span className="font-bold">Typing</span>
                      <span className="animate-bounce">.</span>
                      <span className="animate-bounce delay-100">.</span>
                      <span className="animate-bounce delay-200">.</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} className="p-4 bg-white dark:bg-darkCard border-t border-slate-200 dark:border-darkBorder flex items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*,application/pdf"
                />
                <button
                  type="button"
                  disabled={fileUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 border border-slate-200 dark:border-darkBorder rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  {fileUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Paperclip className="h-5 w-5" />}
                </button>

                <input
                  type="text"
                  placeholder="Type your message here..."
                  value={messageText}
                  onChange={handleTyping}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-darkBorder dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
                />

                <button
                  type="submit"
                  className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-lg transition-colors"
                >
                  <Send className="h-5 w-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <MessageSquare className="h-12 w-12 text-slate-350" />
              <h3 className="font-extrabold text-slate-800 dark:text-white">Your Chat Room</h3>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Select a conversation thread from the inbox to start messaging in real-time.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
