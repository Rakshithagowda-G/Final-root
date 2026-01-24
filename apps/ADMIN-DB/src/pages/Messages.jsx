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
    Trash2,
    Trash
} from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const Messages = () => {
    const { admin } = useAuth();
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [users, setUsers] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loadingChats, setLoadingChats] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const messagesEndRef = useRef(null);
    const menuRef = useRef(null);

    const userId = admin?.userId || admin?.id || admin?._id;

    const fetchChats = async () => {
        try {
            const res = await api.get('/admin/chat');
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
            const res = await api.get(`/admin/chat/${chatId}/messages`);
            if (res.data.success) {
                setMessages(res.data.data);
            }
        } catch (error) {
            toast.error("Failed to load messages");
        } finally {
            setLoadingMessages(false);
        }
    };

    const updateMessages = async (chatId) => {
        try {
            const res = await api.get(`/admin/chat/${chatId}/messages`);
            if (res.data.success) {
                if (res.data.data.length !== messages.length) {
                    setMessages(res.data.data);
                }
            }
        } catch (error) {
            console.error("Error updating messages:", error);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/messages/chat-users');
            if (Array.isArray(res.data)) {
                setUsers(res.data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        }
    };

    useEffect(() => {
        fetchChats();
    }, []);

    useEffect(() => {
        if (isNewChatOpen) {
            fetchUsers();
        }
    }, [isNewChatOpen]);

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

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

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
            const res = await api.post(`/admin/chat/${selectedChat._id}/message`, {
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
            const res = await api.post('/admin/chat/start', { receiverId });
            if (res.data.success) {
                setIsNewChatOpen(false);
                fetchChats();
                const chat = res.data.data;
                const receiver = users.find(u => u._id === receiverId);
                chat.participants = [
                    { _id: userId, name: admin?.name, role: 'ADMIN' },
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
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to remove this conversation from your list?")) return;

        try {
            await api.delete(`/admin/chat/${chatId}`);
            setChats(prev => prev.filter(c => c._id !== chatId));
            if (selectedChat?._id === chatId) {
                setSelectedChat(null);
                setMessages([]);
            }
            toast.success("Conversation removed");
        } catch (error) {
            toast.error("Failed to delete chat");
        }
    };

    const handleClearChat = async () => {
        if (!selectedChat) return;
        if (!window.confirm("Are you sure you want to clear all messages in this conversation?")) return;

        try {
            const res = await api.delete(`/admin/chat/${selectedChat._id}/messages`);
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
        <div className="flex bg-gray-50 h-[calc(100vh-100px)] -m-6 p-6">
            <div className="flex w-full bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                {/* Left Sidebar - Conversation List */}
                <div className={cn(
                    "w-full md:w-[380px] border-r bg-white flex flex-col transition-all duration-300",
                    selectedChat ? "hidden md:flex" : "flex"
                )}>
                    <div className="p-6 border-b space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Messages</h2>
                            <Dialog open={isNewChatOpen} onOpenChange={setIsNewChatOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="rounded-xl bg-gray-50 hover:bg-primary/10 hover:text-primary transition-all duration-200">
                                        <Plus className="w-5 h-5" />
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[425px] rounded-3xl">
                                    <DialogHeader>
                                        <DialogTitle className="text-xl font-bold">New Conversation</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4 mt-4">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                            <Input
                                                placeholder="Search users by name or role..."
                                                className="pl-9 h-11 bg-gray-50 border-none rounded-xl"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                        <div className="max-h-[350px] overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                                            {users.length === 0 ? (
                                                <div className="flex flex-col items-center py-12 text-muted-foreground">
                                                    <User className="w-12 h-12 mb-2 opacity-10" />
                                                    <p className="text-sm font-medium">No users available.</p>
                                                </div>
                                            ) : filteredUsers.length > 0 ? filteredUsers.map(user => (
                                                <div
                                                    key={user._id}
                                                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-2xl cursor-pointer transition-all duration-200 group"
                                                    onClick={() => handleStartChat(user._id)}
                                                >
                                                    <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg group-hover:scale-105 transition-transform">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-bold text-gray-900">{user.name}</p>
                                                        <Badge variant="secondary" className="text-[10px] uppercase font-bold px-1.5 py-0 bg-gray-100 text-gray-500 border-none">{user.role}</Badge>
                                                    </div>
                                                </div>
                                            )) : (
                                                <p className="text-center text-muted-foreground py-8">No users found.</p>
                                            )}
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input placeholder="Search chats..." className="pl-9 bg-gray-50 border-none h-11 rounded-xl focus-visible:ring-1 focus-visible:ring-gray-200" />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {loadingChats ? (
                            <div className="flex justify-center items-center h-40">
                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            </div>
                        ) : chats.length > 0 ? (
                            chats.map(chat => {
                                const partner = getChatPartner(chat);
                                const isSelected = selectedChat?._id === chat._id;
                                return (
                                    <div
                                        key={chat._id}
                                        className={cn(
                                            "flex items-center gap-3 p-4 cursor-pointer transition-all duration-200 relative group mx-2 my-1 rounded-2xl",
                                            isSelected ? "bg-primary/5" : "hover:bg-gray-50"
                                        )}
                                        onClick={() => handleSelectChat(chat)}
                                    >
                                        {isSelected && <div className="absolute left-0 top-4 bottom-4 w-1 bg-primary rounded-full" />}
                                        <div className="relative">
                                            <div className={cn(
                                                "w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl transition-all duration-200",
                                                isSelected ? "bg-primary text-white scale-105" : "bg-gray-100 text-gray-400 group-hover:bg-primary/10 group-hover:text-primary"
                                            )}>
                                                {partner?.name?.charAt(0).toUpperCase()}
                                            </div>
                                            {chat.unreadCount > 0 && (
                                                <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary text-white text-[11px] rounded-full flex items-center justify-center font-black border-4 border-white shadow-sm animate-pulse">
                                                    {chat.unreadCount}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-0.5">
                                                <p className={cn("text-sm truncate", isSelected ? "font-bold text-gray-900" : "font-semibold text-gray-700")}>
                                                    {partner?.name}
                                                </p>
                                                <span className="text-[10px] text-gray-400 font-medium">
                                                    {new Date(chat.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs text-gray-400 truncate flex-1 font-medium">
                                                    {chat.lastMessage || "Start a conversation..."}
                                                </p>
                                                <Badge variant="outline" className="text-[9px] uppercase font-bold px-1.5 h-4 bg-white border-gray-100 text-gray-400">{partner?.role}</Badge>
                                            </div>
                                        </div>
                                        <button
                                            onClick={(e) => handleDeleteChat(e, chat._id)}
                                            className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all rounded-xl"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full p-6 text-center text-muted-foreground">
                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                    <MessageSquare className="w-8 h-8 opacity-20" />
                                </div>
                                <p className="text-sm font-medium text-gray-400">No conversations yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Center Panel - Chat area */}
                <div className={cn(
                    "flex-1 flex flex-col bg-white relative",
                    !selectedChat ? "hidden md:flex" : "flex"
                )}>
                    {selectedChat ? (
                        <>
                            {/* Chat Header */}
                            <div className="px-6 py-4 border-b flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
                                <div className="flex items-center gap-4">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="md:hidden rounded-xl hover:bg-gray-50"
                                        onClick={() => setSelectedChat(null)}
                                    >
                                        <ChevronLeft className="w-5 h-5 text-gray-500" />
                                    </Button>
                                    <div className="relative">
                                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                            {getChatPartner(selectedChat)?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-base leading-tight">{getChatPartner(selectedChat)?.name}</h3>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{getChatPartner(selectedChat)?.role}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="relative" ref={menuRef}>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-gray-400 hover:bg-gray-50 rounded-xl"
                                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                                        >
                                            <MoreVertical className="w-5 h-5" />
                                        </Button>

                                        {isMenuOpen && (
                                            <div
                                                className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-gray-100 shadow-xl z-50 overflow-hidden"
                                            >
                                                <div className="p-2 space-y-1">
                                                    <button
                                                        onClick={() => {
                                                            handleClearChat();
                                                            setIsMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
                                                    >
                                                        <Trash className="w-4 h-4" />
                                                        Clear Chat
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            handleDeleteChat(e, selectedChat._id);
                                                            setIsMenuOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                        Delete Chat
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30 custom-scrollbar">
                                {loadingMessages ? (
                                    <div className="flex flex-col items-center justify-center h-full gap-3">
                                        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-50" />
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Encrypting History...</p>
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground opacity-30">
                                        <MessageSquare className="w-16 h-16 mb-4" />
                                        <p className="text-sm font-medium">No messages in this conversation yet.</p>
                                    </div>
                                ) : messages.map((msg, idx) => {
                                    const isMine = msg.senderId === userId;
                                    return (
                                        <div
                                            key={msg._id}
                                            className={cn(
                                                "flex flex-col",
                                                isMine ? "items-end" : "items-start"
                                            )}
                                        >
                                            <div className={cn(
                                                "max-w-[80%] sm:max-w-[70%] px-4 py-3 rounded-2xl text-sm transition-all duration-200 shadow-sm",
                                                isMine
                                                    ? "bg-primary text-white rounded-tr-none hover:shadow-md"
                                                    : "bg-white border text-gray-700 rounded-tl-none hover:shadow-md border-gray-100"
                                            )}>
                                                {msg.message}
                                            </div>
                                            <span className="text-[9px] text-gray-400 mt-1.5 px-2 font-bold uppercase">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Section */}
                            <div className="p-6 border-t bg-white">
                                <form onSubmit={handleSendMessage} className="flex gap-4 items-center">
                                    <div className="flex-1 relative flex items-center">
                                        <Button type="button" variant="ghost" size="icon" className="absolute left-1 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-full w-10 h-10 transition-all">
                                            <Paperclip className="w-5 h-5" />
                                        </Button>
                                        <Input
                                            placeholder="Type a message..."
                                            className="bg-gray-50 border-none focus-visible:ring-2 focus-visible:ring-primary/20 h-12 pl-12 pr-4 rounded-2xl placeholder:text-gray-400 placeholder:font-medium text-gray-700"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="shrink-0 rounded-2xl w-12 h-12 p-0 shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-200"
                                    >
                                        <Send className="w-5 h-5" />
                                    </Button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center select-none bg-gray-50/30">
                            <div className="relative mb-8">
                                <div className="w-32 h-32 rounded-full bg-white shadow-xl shadow-gray-200/50 flex items-center justify-center">
                                    <MessageSquare className="w-12 h-12 text-primary/20" />
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-primary text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg transform rotate-3">Secure</div>
                            </div>
                            <h3 className="text-3xl font-black text-gray-900 mb-3">Welcome to Messenger</h3>
                            <p className="text-sm text-gray-400 max-w-sm leading-relaxed font-medium">
                                Choose a contact from the list on the left to start a professional and secure conversation.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #e5e7eb;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #d1d5db;
                }
            `}</style>
        </div>
    );
};

export default Messages;
