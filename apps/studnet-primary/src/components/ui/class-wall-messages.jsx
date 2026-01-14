import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { Link } from 'react-router-dom';
import { Bell, AlertCircle } from 'lucide-react';

export const ClassWallMessages = ({ announcements = [] }) => {
    const { mode } = useTheme();
    const isDark = mode === 'dark';
    const isHomePage = window.location.pathname === '/';

    const teacherAnnouncements = announcements.filter(a => a.source === 'TEACHER').slice(0, 3);
    const adminAnnouncements = announcements.filter(a => a.source === 'ADMIN').slice(0, 3);

    const AnnouncementSection = ({ items, source }) => (
        <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between px-1">
                <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    {source === 'TEACHER' ? 'Teachers' : 'School Admin'}
                </span>
                {items.length > 0 && (
                    <Link
                        to={`/announcements?tab=${source?.toLowerCase()}`}
                        className="text-[10px] font-bold text-cyan-500 hover:text-cyan-400 transition-colors"
                    >
                        View All
                    </Link>
                )}
            </div>

            <div className="space-y-3">
                {items.length === 0 ? (
                    <div className={`flex items-center gap-2 py-3 px-4 rounded-xl border border-dashed transition-colors ${isDark ? 'border-gray-800 bg-[#1D2128] text-gray-500' : 'border-gray-100 bg-gray-50 text-gray-400'}`}>
                        <AlertCircle className="w-3 h-3" />
                        <p className="text-[10px]">No announcements</p>
                    </div>
                ) : (
                    items.map((announcement, index) => (
                        <Link
                            key={announcement._id || index}
                            to="/announcements"
                            className={`block relative rounded-xl p-3 pl-4 border shadow-sm hover:shadow transition-all overflow-hidden ${isDark ? 'bg-[#1D2128] border-gray-800' : 'bg-gray-50 border-gray-100'}`}
                        >
                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${announcement.isPinned ? 'bg-yellow-500' : (source === 'TEACHER' ? 'bg-cyan-500' : 'bg-purple-500')}`} />
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between gap-2">
                                    <h4 className={`text-xs font-bold leading-tight truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        {announcement.title}
                                    </h4>
                                    {announcement.isPinned && <span className="text-yellow-500 text-[10px]">📌</span>}
                                </div>
                                <div className={`flex items-center gap-1.5 text-[9px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                    <span className="font-semibold text-cyan-500">{announcement.issuedBy?.name}</span>
                                    <span>•</span>
                                    <span>{new Date(announcement.issuedDate).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className={`rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden h-full flex flex-col ${isDark && isHomePage ? 'bg-[#181B21]' : 'bg-white'}`}
        >
            {/* Header */}
            <div className={`p-4 flex items-center justify-between border-b ${isDark && isHomePage ? 'border-[#232730] bg-cyan-950/20' : 'border-gray-50 bg-cyan-50/50'}`}>
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-cyan-500/10 rounded-lg">
                        <Bell className="w-4 h-4 text-cyan-500" />
                    </div>
                    <h2 className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Announcements</h2>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 flex-1 flex flex-col gap-6 overflow-y-auto scrollbar-hide">
                <AnnouncementSection items={teacherAnnouncements} source="TEACHER" />
                <div className={`w-full h-px ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`} />
                <AnnouncementSection items={adminAnnouncements} source="ADMIN" />
            </div>
        </motion.div>
    );
};

