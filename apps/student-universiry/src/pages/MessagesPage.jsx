import React, { useState, useEffect, useRef } from 'react';
import {
    Search,
    Send,
    User,
    Plus,
    MoreVertical,
    Paperclip,
    Loader2,
    ChevronLeft,
    MessageSquare,
    Circle,
    X,
    Trash2,
    Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';

const API_ROOT = 'http://localhost:3002/api';
const STUDENT_API = `${API_ROOT}/student`;

export default function MessagesPage() {
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loadingChats, setLoadingChats] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [showNewChatModal, setShowNewChatModal] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const { darkMode } = useDarkMode();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const messagesEndRef = useRef(null);
    const menuRef = useRef(null);

    const cn = (...classes) => classes.filter(Boolean).join(' ');

    const fetchWithAuth = (url, options = {}) => {
        return fetch(url, {
            ...options,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        }).then(res => res.json());
    };

    useEffect(() => {
        fetchProfile();
        fetchChats();
    }, []);

    useEffect(() => {
        if (showNewChatModal) {
            fetchUsers();
        }
    }, [showNewChatModal]);

    const fetchProfile = async () => {
        try {
            const data = await fetchWithAuth(`${API_ROOT}/auth/session`);
            if (data.success && data.isAuthenticated) {
                setCurrentUser({
                    _id: data.userId,
                    role: data.role,
                    name: data.name || 'Student'
                });
            }
        } catch (error) {
            console.error("Error fetching profile:", error);
        }
    };

    const userId = currentUser?._id;

    const fetchChats = async () => {
        try {
            const data = await fetchWithAuth(`${API_ROOT}/student/chat`);
            if (data.success) {
                setChats(data.data);
            }
        } catch (error) {
            console.error("Error fetching chats:", error);
        } finally {
            setLoadingChats(false);
        }
    };

    const fetchMessages = async (chatId) => {
        try {
            setLoadingMessages(true);
            const data = await fetchWithAuth(`${API_ROOT}/student/chat/${chatId}/messages`);
            if (data.success) {
                setMessages(data.data);
            }
        } catch (error) {
            console.error("Failed to load messages");
        } finally {
            setLoadingMessages(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const data = await fetchWithAuth(`${API_ROOT}/student/messages/chat-users`);
            if (Array.isArray(data)) {
                setUsers(data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    const updateMessages = async (chatId) => {
        try {
            const data = await fetchWithAuth(`${API_ROOT}/student/chat/${chatId}/messages`);
            if (data.success) {
                if (data.data.length !== messages.length) {
                    setMessages(data.data);
                }
            }
        } catch (error) {
            console.error("Error updating messages:", error);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            fetchChats();
            if (selectedChat) {
                updateMessages(selectedChat._id);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [selectedChat, messages.length]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleSelectChat = (chat) => {
        setSelectedChat(chat);
        fetchMessages(chat._id);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedChat) return;

        const messageContent = newMessage.trim();
        setNewMessage("");

        try {
            const data = await fetchWithAuth(`${API_ROOT}/student/chat/${selectedChat._id}/message`, {
                method: 'POST',
                body: JSON.stringify({ message: messageContent })
            });
            if (data.success) {
                setMessages([...messages, data.data]);
                fetchChats();
            }
        } catch (error) {
            console.error("Failed to send message");
        }
    };

    const handleStartChat = async (receiverId) => {
        try {
            const data = await fetchWithAuth(`${API_ROOT}/student/chat/start`, {
                method: 'POST',
                body: JSON.stringify({ receiverId })
            });
            if (data.success) {
                setShowNewChatModal(false);
                fetchChats();
                const chat = data.data;
                const receiver = users.find(u => u._id === receiverId);
                if (receiver) {
                    chat.participants = [
                        { _id: userId, name: currentUser?.name, role: 'STUDENT' },
                        { _id: receiverId, name: receiver.name, role: receiver.role }
                    ];
                }
                setSelectedChat(chat);
                fetchMessages(chat._id);
            }
        } catch (error) {
            alert(error.message || "Failed to start chat");
        }
    };

    const handleDeleteChat = async (e, chatId) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this chat?")) return;
        try {
            const data = await fetchWithAuth(`${API_ROOT}/student/chat/${chatId}`, {
                method: 'DELETE'
            });
            if (data.success) {
                setChats(chats.filter(c => c._id !== chatId));
                if (selectedChat?._id === chatId) setSelectedChat(null);
            }
        } catch (error) {
            console.error("Error deleting chat:", error);
        }
    };

    const handleClearChat = async () => {
        if (!selectedChat) return;
        if (!window.confirm("Are you sure you want to clear all messages in this conversation?")) return;
        try {
            const data = await fetchWithAuth(`${API_ROOT}/student/chat/${selectedChat._id}/messages`, {
                method: 'DELETE'
            });
            if (data.success) {
                setMessages([]);
                fetchChats();
            }
        } catch (error) {
            console.error("Error clearing chat:", error);
        }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getChatPartner = (chat) => {
        if (!chat?.participants || !userId) return null;
        return chat.participants.find(p => p._id.toString() !== userId.toString());
    };

    return (
        <PageWithSidebar>
            <div className="flex flex-1 min-w-0 h-full p-2 sm:p-3 md:p-4 lg:p-6">
                <div className={`w-full h-full rounded-2xl shadow-xl flex flex-col overflow-hidden relative ${!darkMode ? 'bg-slate-50' : 'bg-[#0F172A]'}`}>
                    <DashboardNavbar />
                    <div className="flex-1 flex overflow-hidden">
                        {/* Sidebar - Chat List */}
                        <div className={cn(
                            "w-full md:w-[380px] border-r flex flex-col transition-all duration-300",
                            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100",
                            selectedChat ? "hidden md:flex" : "flex"
                        )}>
                            <div className={cn("p-8 border-b space-y-6", darkMode ? "border-slate-800" : "border-slate-50")}>
                                <div className="flex items-center justify-between">
                                    <h2 className={cn("text-3xl font-black tracking-tight", darkMode ? "text-white" : "text-slate-900")}>Inbox</h2>
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setShowNewChatModal(true)}
                                        className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all duration-200 shadow-lg shadow-blue-200"
                                    >
                                        <Plus size={20} />
                                    </motion.button>
                                </div>
                                <div className="relative group">
                                    <Search className={cn("absolute left-4 top-1/2 -translate-y-1/2 transition-colors", darkMode ? "text-slate-500 group-focus-within:text-blue-400" : "text-slate-400 group-focus-within:text-blue-500")} size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search conversations..."
                                        className={cn(
                                            "w-full pl-12 pr-4 py-3.5 border-none rounded-[1.25rem] text-sm focus:ring-2 transition-all outline-none font-medium",
                                            darkMode ? "bg-slate-800/50 text-slate-200 placeholder:text-slate-600 focus:ring-blue-500/20" : "bg-slate-50 text-slate-700 placeholder:text-slate-400 focus:ring-blue-500/10"
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                                {loadingChats ? (
                                    <div className="flex justify-center items-center h-40">
                                        <Loader2 className="animate-spin text-blue-600" />
                                    </div>
                                ) : chats.length > 0 ? (
                                    chats.map(chat => {
                                        const partner = getChatPartner(chat);
                                        const isSelected = selectedChat?._id === chat._id;
                                        return (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                key={chat._id}
                                                onClick={() => handleSelectChat(chat)}
                                                className={cn(
                                                    "flex items-center gap-4 p-4 cursor-pointer transition-all duration-300 relative group mb-1 rounded-[1.5rem]",
                                                    isSelected
                                                        ? (darkMode ? "bg-blue-900/20" : "bg-blue-50/80")
                                                        : (darkMode ? "hover:bg-slate-800/50" : "hover:bg-slate-50")
                                                )}
                                            >
                                                {isSelected && <div className="absolute left-2 top-6 bottom-6 w-1.5 bg-blue-600 rounded-full" />}
                                                <div className="relative shrink-0">
                                                    <div className={cn(
                                                        "w-14 h-14 rounded-[1.25rem] flex items-center justify-center font-bold text-xl transition-all duration-300",
                                                        isSelected ? "bg-blue-600 text-white scale-105 shadow-lg shadow-blue-200" : (darkMode ? "bg-slate-800 text-slate-500" : "bg-slate-100 text-slate-400")
                                                    )}>
                                                        {partner?.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    {chat.unreadCount > 0 && (
                                                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-[11px] rounded-full flex items-center justify-center font-black border-4 border-white dark:border-slate-900 shadow-xl animate-pulse">
                                                            {chat.unreadCount}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <p className={cn("text-sm truncate leading-tight", isSelected ? (darkMode ? "text-white font-black" : "font-black text-slate-900") : (darkMode ? "text-slate-300 font-bold" : "font-bold text-slate-700"))}>
                                                            {partner?.name}
                                                        </p>
                                                        <span className={cn("text-[10px] font-bold whitespace-nowrap ml-2", darkMode ? "text-slate-500" : "text-slate-400")}>
                                                            {new Date(chat.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className={cn("text-xs truncate flex-1 font-medium", darkMode ? "text-slate-500" : "text-slate-400")}>
                                                            {chat.lastMessage || "Start a conversation..."}
                                                        </p>
                                                        <span className={cn("text-[9px] px-2 py-0.5 rounded-lg font-black uppercase tracking-tighter transition-colors",
                                                            darkMode ? "bg-slate-800 text-slate-500 group-hover:bg-slate-700" : "bg-slate-100 text-slate-500 group-hover:bg-white")}>
                                                            {partner?.role}
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={(e) => handleDeleteChat(e, chat._id)}
                                                    className={cn("opacity-0 group-hover:opacity-100 p-2 transition-all rounded-xl", darkMode ? "text-slate-600 hover:text-red-400 hover:bg-red-400/10" : "text-slate-300 hover:text-red-500 hover:bg-red-50")}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </motion.div>
                                        );
                                    })
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-300">
                                        <div className={cn("w-20 h-20 rounded-full flex items-center justify-center mb-4", darkMode ? "bg-slate-800/50" : "bg-slate-50")}>
                                            <MessageSquare size={32} className="opacity-20" />
                                        </div>
                                        <p className={cn("text-sm font-bold uppercase tracking-widest", darkMode ? "text-slate-600" : "text-slate-400")}>No Messages</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Main Chat Area */}
                        <div className={cn(
                            "flex-1 flex flex-col relative",
                            darkMode ? "bg-slate-900/50" : "bg-white",
                            !selectedChat ? "hidden md:flex" : "flex"
                        )}>
                            {selectedChat ? (
                                <>
                                    {/* Chat Header */}
                                    <div className={cn("px-8 py-5 border-b flex items-center justify-between backdrop-blur-xl sticky top-0 z-20",
                                        darkMode ? "bg-slate-900/90 border-slate-800" : "bg-white/90 border-slate-50")}>
                                        <div className="flex items-center gap-4">
                                            <button onClick={() => setSelectedChat(null)} className={cn("md:hidden p-2.5 rounded-2xl transition-colors", darkMode ? "hover:bg-slate-800" : "hover:bg-slate-50")}>
                                                <ChevronLeft size={20} className={darkMode ? "text-slate-400" : "text-slate-600"} />
                                            </button>
                                            <div className="relative">
                                                <div className={cn("w-12 h-12 rounded-[1.1rem] flex items-center justify-center font-black text-lg",
                                                    darkMode ? "bg-blue-900/30 text-blue-400" : "bg-blue-100 text-blue-600")}>
                                                    {getChatPartner(selectedChat)?.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full shadow-lg" />
                                            </div>
                                            <div>
                                                <h3 className={cn("font-black text-base leading-tight", darkMode ? "text-white" : "text-slate-900")}>{getChatPartner(selectedChat)?.name}</h3>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-[10px] text-blue-600 font-black uppercase tracking-widest leading-none">{getChatPartner(selectedChat)?.role}</span>
                                                    <span className="text-[10px] text-green-500 font-bold uppercase">• Online</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="relative" ref={menuRef}>
                                                <button
                                                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                                                    className={cn("p-2.5 transition-all rounded-2xl",
                                                        darkMode ? "text-slate-500 hover:bg-slate-800" : "text-slate-400 hover:bg-slate-50"
                                                    )}
                                                >
                                                    <MoreVertical size={20} />
                                                </button>

                                                <AnimatePresence>
                                                    {isMenuOpen && (
                                                        <motion.div
                                                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                            className={cn(
                                                                "absolute right-0 mt-2 w-48 rounded-2xl shadow-xl border z-50 overflow-hidden",
                                                                darkMode ? "bg-slate-900 border-slate-800 shadow-slate-950/50" : "bg-white border-slate-100 shadow-slate-200/50"
                                                            )}
                                                        >
                                                            <div className="p-2 space-y-1">
                                                                <button
                                                                    onClick={() => {
                                                                        handleClearChat();
                                                                        setIsMenuOpen(false);
                                                                    }}
                                                                    className={cn(
                                                                        "w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-colors",
                                                                        darkMode ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-50"
                                                                    )}
                                                                >
                                                                    <Trash size={16} />
                                                                    Clear Chat
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        handleDeleteChat(e, selectedChat._id);
                                                                        setIsMenuOpen(false);
                                                                    }}
                                                                    className={cn(
                                                                        "w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-colors text-red-500",
                                                                        darkMode ? "hover:bg-red-400/10" : "hover:bg-red-50"
                                                                    )}
                                                                >
                                                                    <Trash2 size={16} />
                                                                    Delete Chat
                                                                </button>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Messages Area */}
                                    <div className={cn("flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar", darkMode ? "bg-slate-950/20" : "bg-slate-50/30")}>
                                        {loadingMessages ? (
                                            <div className="flex flex-col items-center justify-center h-full gap-4">
                                                <Loader2 className="animate-spin text-blue-600 opacity-50" size={32} />
                                                <p className={cn("text-[10px] font-black uppercase tracking-[0.2em]", darkMode ? "text-slate-600" : "text-slate-400")}>Loading Thread</p>
                                            </div>
                                        ) : messages.map((msg, idx) => {
                                            const isMine = msg.senderId === userId;
                                            return (
                                                <motion.div
                                                    initial={{ opacity: 0, x: isMine ? 20 : -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    key={msg._id}
                                                    className={cn(
                                                        "flex flex-col max-w-[85%] sm:max-w-[75%]",
                                                        isMine ? "ml-auto items-end" : "items-start"
                                                    )}
                                                >
                                                    <div className={cn(
                                                        "px-5 py-4 rounded-[1.75rem] text-sm shadow-sm transition-all duration-300",
                                                        isMine
                                                            ? "bg-blue-600 text-white rounded-tr-none shadow-blue-200/50 hover:shadow-lg hover:shadow-blue-200/50"
                                                            : (darkMode
                                                                ? "bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-none hover:shadow-lg hover:shadow-slate-800/50"
                                                                : "bg-white border border-slate-100 text-slate-700 rounded-tl-none hover:shadow-lg hover:shadow-slate-100")
                                                    )}>
                                                        {msg.message}
                                                    </div>
                                                    <span className={cn("text-[10px] mt-2 px-3 font-bold uppercase tracking-tight", darkMode ? "text-slate-600" : "text-slate-400")}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </motion.div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Message Input Section */}
                                    <div className={cn("p-8 border-t", darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-50")}>
                                        <form onSubmit={handleSendMessage} className="flex gap-4 items-center">
                                            <div className="flex-1 relative flex items-center">
                                                <button
                                                    type="button"
                                                    className={cn("absolute left-2 p-2.5 transition-all duration-200 rounded-full", darkMode ? "text-slate-500 hover:text-blue-400 hover:bg-blue-400/10" : "text-slate-400 hover:text-blue-600 hover:bg-blue-50")}
                                                >
                                                    <Paperclip size={22} />
                                                </button>
                                                <input
                                                    type="text"
                                                    value={newMessage}
                                                    onChange={(e) => setNewMessage(e.target.value)}
                                                    placeholder="Write your message..."
                                                    className={cn(
                                                        "w-full pl-14 pr-6 py-4 border-none rounded-[1.5rem] text-sm focus:ring-2 transition-all outline-none font-medium",
                                                        darkMode ? "bg-slate-800/50 text-slate-200 placeholder:text-slate-600 focus:ring-blue-500/20" : "bg-slate-50 text-slate-700 placeholder:text-slate-400 focus:ring-blue-500/10"
                                                    )}
                                                />
                                            </div>
                                            <motion.button
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                type="submit"
                                                disabled={!newMessage.trim()}
                                                className="p-4 bg-blue-600 text-white rounded-[1.25rem] shadow-xl shadow-blue-200 hover:bg-blue-700 disabled:opacity-40 disabled:shadow-none disabled:scale-100 transition-all"
                                            >
                                                <Send size={22} />
                                            </motion.button>
                                        </form>
                                    </div>
                                </>
                            ) : (
                                <div className={cn("flex-1 flex flex-col items-center justify-center p-12 text-center select-none", darkMode ? "bg-slate-900/20" : "bg-slate-50/20")}>
                                    <motion.div
                                        initial={{ scale: 0.9, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        className={cn("w-32 h-32 rounded-[2.5rem] shadow-2xl flex items-center justify-center mb-8 rotate-3", darkMode ? "bg-slate-800 shadow-slate-950/50" : "bg-white shadow-slate-200/50")}
                                    >
                                        <MessageSquare size={48} className={darkMode ? "text-slate-700" : "text-blue-100"} />
                                    </motion.div>
                                    <h3 className={cn("text-4xl font-black mb-4 tracking-tight", darkMode ? "text-white" : "text-slate-900")}>Messenger</h3>
                                    <p className={cn("max-w-sm mx-auto text-sm leading-relaxed font-medium", darkMode ? "text-slate-500" : "text-slate-400")}>
                                        Collaborate with your teachers and school admins in real-time. Select a person to start chatting.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {showNewChatModal && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className={cn("rounded-[2.5rem] shadow-2xl max-w-md w-full overflow-hidden border", darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100")}
                        >
                            <div className={cn("p-10 border-b flex items-center justify-between", darkMode ? "border-slate-800" : "border-slate-50")}>
                                <h3 className={cn("text-2xl font-black", darkMode ? "text-white" : "text-slate-900")}>New Chat</h3>
                                <button
                                    onClick={() => setShowNewChatModal(false)}
                                    className={cn("p-3 rounded-full transition-colors", darkMode ? "hover:bg-slate-800 text-slate-500" : "hover:bg-slate-50 text-slate-400")}
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <div className="p-10 space-y-8">
                                <div className="relative group">
                                    <Search className={cn("absolute left-4 top-1/2 -translate-y-1/2 transition-colors", darkMode ? "text-slate-500 group-focus-within:text-blue-400" : "text-slate-400 group-focus-within:text-blue-500")} size={20} />
                                    <input
                                        type="text"
                                        placeholder="Search people..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className={cn(
                                            "w-full pl-14 pr-6 py-4.5 border-none rounded-[1.5rem] text-sm focus:ring-4 transition-all outline-none font-medium",
                                            darkMode ? "bg-slate-800/50 text-white placeholder:text-slate-600 focus:ring-blue-500/5" : "bg-slate-50 text-slate-900 focus:ring-blue-500/5"
                                        )}
                                    />
                                </div>
                                <div className="max-h-[400px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                                    {users.length === 0 ? (
                                        <div className={cn("py-12 text-center font-bold uppercase tracking-widest leading-loose", darkMode ? "text-slate-700" : "text-slate-300")}>No users available<br />to start a chat</div>
                                    ) : filteredUsers.length > 0 ? filteredUsers.map(user => (
                                        <motion.div
                                            whileHover={{ x: 5 }}
                                            key={user._id}
                                            onClick={() => handleStartChat(user._id)}
                                            className={cn("flex items-center gap-4 p-4 rounded-[1.5rem] cursor-pointer transition-all border",
                                                darkMode ? "border-transparent hover:bg-blue-900/20 hover:border-blue-900/50" : "border-transparent hover:bg-blue-50/80 hover:border-blue-100")}
                                        >
                                            <div className={cn("w-14 h-14 rounded-[1.25rem] flex items-center justify-center font-black text-xl",
                                                darkMode ? "bg-blue-900/30 text-blue-400" : "bg-blue-100 text-blue-600")}>
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className={cn("font-black", darkMode ? "text-white" : "text-slate-900")}>{user.name}</p>
                                                <span className={cn("text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest shadow-sm border mt-1 inline-block",
                                                    darkMode ? "bg-slate-800 text-blue-400 border-slate-700" : "bg-white text-blue-600 border-blue-50")}>{user.role}</span>
                                            </div>
                                        </motion.div>
                                    )) : (
                                        <div className={cn("py-12 text-center font-bold uppercase tracking-widest", darkMode ? "text-slate-700" : "text-slate-300")}>No results found</div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: ${darkMode ? "#334155" : "#cbd5e1"};
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: ${darkMode ? "#475569" : "#94a3b8"};
                }
            `}</style>
        </PageWithSidebar>
    );
}
