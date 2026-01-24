import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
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
import api from '../../../../lib/api';
import { toast } from 'sonner';
import { useAuth } from '../../../../context/AuthContext';

export default function Messages() {
    const { role } = useAuth();
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loadingChats, setLoadingChats] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [showNewChatModal, setShowNewChatModal] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const messagesEndRef = useRef(null);
    const menuRef = useRef(null);

    const cn = (...classes) => classes.filter(Boolean).join(' ');

    const location = useLocation();

    useEffect(() => {
        fetchProfile();
        fetchChats();
    }, []);

    useEffect(() => {
        if (chats.length > 0 && location.state?.chatId && !selectedChat) {
            const targetChat = chats.find(c => c._id === location.state.chatId);
            if (targetChat) {
                handleSelectChat(targetChat);
            }
        }
    }, [chats, location.state]);

    useEffect(() => {
        if (showNewChatModal) {
            fetchUsers();
        }
    }, [showNewChatModal]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/teacher/auth/session');
            if (res.data.success && res.data.isAuthenticated) {
                setCurrentUser({
                    _id: res.data.userId,
                    role: res.data.role,
                    name: res.data.name || 'Teacher'
                });
            }
        } catch (error) {
            console.error("Error fetching profile:", error);
        }
    };

    const userId = currentUser?._id;

    const fetchChats = async () => {
        try {
            const res = await api.get('/teacher/chat');
            if (res.data.success) {
                setChats(res.data.data);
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
            const res = await api.get(`/teacher/chat/${chatId}/messages`);
            if (res.data.success) {
                setMessages(res.data.data);
            }
        } catch (error) {
            toast.error("Failed to load messages");
        } finally {
            setLoadingMessages(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await api.get('/teacher/messages/chat-users');
            if (Array.isArray(res.data)) {
                setUsers(res.data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    const updateMessages = async (chatId) => {
        try {
            const res = await api.get(`/teacher/chat/${chatId}/messages`);
            if (res.data.success) {
                if (res.data.data.length !== messages.length) {
                    setMessages(res.data.data);
                }
            }
        } catch (error) {
            console.error("Error updating messages:", error);
        }
    };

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
            const res = await api.post(`/teacher/chat/${selectedChat._id}/message`, {
                message: messageContent
            });
            if (res.data.success) {
                setMessages([...messages, res.data.data]);
                fetchChats();
            }
        } catch (error) {
            toast.error("Failed to send message");
        }
    };

    const handleStartChat = async (receiverId) => {
        try {
            const res = await api.post('/teacher/chat/start', { receiverId });
            if (res.data.success) {
                setShowNewChatModal(false);
                fetchChats();
                const chat = res.data.data;
                const receiver = users.find(u => u._id === receiverId);
                chat.participants = [
                    { _id: userId, name: currentUser?.name, role: role },
                    { _id: receiverId, name: receiver.name, role: receiver.role }
                ];
                setSelectedChat(chat);
                fetchMessages(chat._id);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to start chat");
        }
    };

    const handleDeleteChat = async (e, chatId) => {
        if (e) e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this conversation?")) return;
        try {
            const res = await api.delete(`/teacher/chat/${chatId}`);
            if (res.data.success) {
                setChats(prev => prev.filter(c => c._id !== chatId));
                if (selectedChat?._id === chatId) setSelectedChat(null);
                toast.success("Chat deleted");
            }
        } catch (error) {
            toast.error("Failed to delete chat");
        }
    };

    const handleClearChat = async () => {
        if (!selectedChat) return;
        if (!window.confirm("Are you sure you want to clear all messages in this conversation?")) return;
        try {
            const res = await api.delete(`/teacher/chat/${selectedChat._id}/messages`);
            if (res.data.success) {
                setMessages([]);
                fetchChats();
                toast.success("Conversation cleared");
            }
        } catch (error) {
            toast.error("Failed to clear chat");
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
        <div className="flex bg-[#f1f5f9] h-[calc(100vh-140px)] p-4 lg:p-6 overflow-hidden rounded-[2.5rem]">
            <div className="flex w-full bg-white rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
                {/* Sidebar - Chat List */}
                <div className={cn(
                    "w-full md:w-[380px] border-r border-slate-50 flex flex-col bg-white transition-all duration-300",
                    selectedChat ? "hidden md:flex" : "flex"
                )}>
                    <div className="p-8 border-b border-slate-50 space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Messages</h2>
                            <button
                                onClick={() => setShowNewChatModal(true)}
                                className="p-3 bg-indigo-600 text-white rounded-[1.25rem] hover:bg-indigo-700 transition-all duration-200 shadow-lg shadow-indigo-100"
                            >
                                <Plus size={20} />
                            </button>
                        </div>
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search conversations..."
                                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none text-slate-700 placeholder:text-slate-400 font-medium"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
                        {loadingChats ? (
                            <div className="flex justify-center items-center h-40">
                                <Loader2 className="animate-spin text-indigo-600" />
                            </div>
                        ) : chats.length > 0 ? (
                            chats.map(chat => {
                                const partner = getChatPartner(chat);
                                const isSelected = selectedChat?._id === chat._id;
                                return (
                                    <div
                                        key={chat._id}
                                        onClick={() => handleSelectChat(chat)}
                                        className={cn(
                                            "flex items-center gap-4 p-4 cursor-pointer transition-all duration-300 relative group mb-1 rounded-3xl",
                                            isSelected ? "bg-indigo-50/50" : "hover:bg-slate-50"
                                        )}
                                    >
                                        {isSelected && <div className="absolute left-2 top-6 bottom-6 w-1.5 bg-indigo-600 rounded-full" />}
                                        <div className="relative shrink-0">
                                            <div className={cn(
                                                "w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl transition-all duration-300",
                                                isSelected ? "bg-indigo-600 text-white scale-105 shadow-lg shadow-indigo-200" : "bg-slate-100 text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-600"
                                            )}>
                                                {partner?.name?.charAt(0).toUpperCase()}
                                            </div>
                                            {chat.unreadCount > 0 && (
                                                <div className="absolute -top-1 -right-1 w-6 h-6 bg-rose-500 text-white text-[11px] rounded-full flex items-center justify-center font-black border-4 border-white shadow-xl animate-bounce">
                                                    {chat.unreadCount}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className={cn("text-sm truncate leading-tight", isSelected ? "font-black text-slate-900" : "font-bold text-slate-700")}>
                                                    {partner?.name}
                                                </p>
                                                <span className="text-[10px] text-slate-400 font-bold whitespace-nowrap ml-1">
                                                    {new Date(chat.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs text-slate-400 truncate flex-1 font-medium italic">
                                                    {chat.lastMessage || "Start a conversation..."}
                                                </p>
                                                <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-lg font-black uppercase tracking-tighter group-hover:bg-white transition-colors">{partner?.role}</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={(e) => handleDeleteChat(e, chat._id)}
                                            className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all rounded-xl"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-300">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                    <MessageSquare size={32} className="opacity-20" />
                                </div>
                                <p className="text-sm font-bold uppercase tracking-widest text-slate-400">No Messages Yet</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Main Chat Area */}
                <div className={cn(
                    "flex-1 flex flex-col bg-white relative",
                    !selectedChat ? "hidden md:flex" : "flex"
                )}>
                    {selectedChat ? (
                        <>
                            {/* Chat Header */}
                            <div className="px-8 py-5 border-b border-slate-50 flex items-center justify-between bg-white/95 backdrop-blur-xl sticky top-0 z-20">
                                <div className="flex items-center gap-4">
                                    <button onClick={() => setSelectedChat(null)} className="md:hidden p-2.5 hover:bg-slate-50 rounded-2xl transition-colors">
                                        <ChevronLeft size={20} className="text-slate-600" />
                                    </button>
                                    <div className="relative">
                                        <div className="w-12 h-12 rounded-[1rem] bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-lg">
                                            {getChatPartner(selectedChat)?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full shadow-lg" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-800 text-base leading-tight">{getChatPartner(selectedChat)?.name}</h3>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-[10px] text-indigo-600 font-black uppercase tracking-widest leading-none">{getChatPartner(selectedChat)?.role}</span>
                                            <span className="text-[10px] text-emerald-500 font-bold uppercase">• Active Now</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="relative" ref={menuRef}>
                                        <button
                                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                                            className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-2xl transition-all"
                                        >
                                            <MoreVertical size={20} />
                                        </button>

                                        {isMenuOpen && (
                                            <div
                                                className="absolute right-0 mt-3 w-48 rounded-[1.5rem] bg-white border border-slate-100 shadow-2xl z-50 overflow-hidden"
                                            >
                                                <div className="p-2 space-y-1">
                                                    <button
                                                        onClick={(e) => {
                                                            handleClearChat();
                                                            setIsMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-black text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
                                                    >
                                                        <Trash size={16} />
                                                        Clear Chat
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            handleDeleteChat(e, selectedChat._id);
                                                            setIsMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-black text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                        Delete Chat
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/40 custom-scrollbar">
                                {loadingMessages ? (
                                    <div className="flex flex-col items-center justify-center h-full gap-4">
                                        <Loader2 className="animate-spin text-indigo-600 opacity-40" size={40} />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Synching Messenger</p>
                                    </div>
                                ) : messages.map((msg, idx) => {
                                    const isMine = msg.senderId === userId;
                                    return (
                                        <div
                                            key={msg._id}
                                            className={cn(
                                                "flex flex-col max-w-[85%] sm:max-w-[70%]",
                                                isMine ? "ml-auto items-end" : "items-start"
                                            )}
                                        >
                                            <div className={cn(
                                                "px-5 py-4 rounded-[1.8rem] text-sm shadow-sm transition-all duration-300",
                                                isMine
                                                    ? "bg-indigo-600 text-white rounded-tr-none shadow-indigo-100 hover:shadow-xl hover:shadow-indigo-100"
                                                    : "bg-white border border-slate-100 text-slate-700 rounded-tl-none hover:shadow-xl hover:shadow-slate-50"
                                            )}>
                                                {msg.message}
                                            </div>
                                            <span className="text-[10px] text-slate-400 mt-2 px-3 font-bold uppercase tracking-tight">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input Section */}
                            <div className="p-8 bg-white border-t border-slate-50">
                                <form onSubmit={handleSendMessage} className="flex gap-4 items-center">
                                    <div className="flex-1 relative flex items-center">
                                        <button
                                            type="button"
                                            className="absolute left-2 p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all duration-200"
                                        >
                                            <Paperclip size={22} />
                                        </button>
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="Write something..."
                                            className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-[1.5rem] text-sm focus:ring-4 focus:ring-indigo-500/5 transition-all outline-none text-slate-700 placeholder:text-slate-400 font-medium"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="p-4 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 disabled:opacity-40 disabled:shadow-none disabled:scale-100 transition-all font-black"
                                    >
                                        <Send size={22} />
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center select-none bg-slate-50/20">
                            <div
                                className="w-40 h-40 bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 flex items-center justify-center mb-10 rotate-6"
                            >
                                <MessageSquare size={56} className="text-indigo-50" />
                            </div>
                            <h3 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Messenger</h3>
                            <p className="text-slate-400 max-w-sm mx-auto text-sm leading-relaxed font-medium">
                                Stay connected with your students, parents, and administrative staff. Select a chat to start a conversation.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* New Chat Modal */}
            {showNewChatModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4">
                    <div
                        className="bg-white rounded-[3rem] shadow-2xl max-w-lg w-full overflow-hidden border border-slate-100"
                    >
                        <div className="p-10 border-b border-slate-50 flex items-center justify-between text-indigo-600">
                            <h3 className="text-3xl font-black">New Chat</h3>
                            <button
                                onClick={() => setShowNewChatModal(false)}
                                className="p-3 hover:bg-slate-50 rounded-full transition-colors text-slate-400"
                            >
                                <X size={28} />
                            </button>
                        </div>
                        <div className="p-10 space-y-8">
                            <div className="relative group">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={24} />
                                <input
                                    type="text"
                                    placeholder="Search by name or role..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-16 pr-8 py-5 bg-slate-50 border-none rounded-3xl text-sm focus:ring-4 focus:ring-indigo-500/5 transition-all outline-none text-slate-900 font-bold shadow-inner"
                                />
                            </div>
                            <div className="max-h-[400px] overflow-y-auto pr-2 space-y-4 custom-scrollbar">
                                {users.length === 0 ? (
                                    <div className="py-20 text-center text-slate-300 font-black uppercase tracking-[0.2em] leading-loose">No users available</div>
                                ) : filteredUsers.length > 0 ? filteredUsers.map(user => (
                                    <div
                                        key={user._id}
                                        onClick={() => handleStartChat(user._id)}
                                        className="flex items-center gap-5 p-5 hover:bg-indigo-50/50 rounded-[2rem] cursor-pointer transition-all border border-transparent hover:border-indigo-100"
                                    >
                                        <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-100 flex items-center justify-center text-indigo-600 font-black text-2xl shadow-sm">
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-900 text-lg">{user.name}</p>
                                            <span className="text-[11px] bg-white text-indigo-600 px-4 py-1.5 rounded-2xl font-black uppercase tracking-widest shadow-sm border border-indigo-50 mt-2 inline-block leading-none">{user.role}</span>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="py-20 text-center text-slate-300 font-black uppercase tracking-[0.2em]">No results found</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e2e8f0;
                    border-radius: 20px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #cbd5e1;
                }
            `}</style>
        </div>
    );
}
