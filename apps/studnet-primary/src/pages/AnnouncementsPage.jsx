import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useTheme } from '../context/ThemeContext';
import { Bell, Calendar, ChevronRight } from 'lucide-react';
import { getAnnouncements } from '../lib/api';

function AnnouncementsPage() {
  const { mode } = useTheme();
  const isDark = mode === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();
  const studentId = searchParams.get('studentId') || undefined;
  const initialTab = searchParams.get('tab')?.toUpperCase() || 'TEACHER';

  const [data, setData] = useState({ teacherAnnouncements: [], adminAnnouncements: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await getAnnouncements(studentId);
        setData(response || { teacherAnnouncements: [], adminAnnouncements: [] });
      } catch (error) {
        console.error('Error fetching announcements:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

  const filteredAnnouncements = activeTab === 'TEACHER' ? data.teacherAnnouncements : data.adminAnnouncements;

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams(prev => {
      prev.set('tab', tab.toLowerCase());
      return prev;
    });
  };

  return (
    <PageWithSidebar>
      <div className="flex flex-1 min-w-0 h-full p-2 sm:p-4 md:p-6">
        <div className={`w-full h-full rounded-[32px] shadow-2xl flex flex-col overflow-hidden relative transition-all duration-500 ${isDark ? 'bg-[#0F1115]' : 'bg-[#FDFCF0]'}`}>
          <DashboardNavbar />

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10 flex flex-col gap-8">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <h1 className={`text-4xl font-[900] tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`} style={{ fontFamily: 'Poppins, sans-serif' }}>
                  School Wall 📝
                </h1>
                <p className={`text-sm font-bold opacity-70 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                  Check out what's happening at school!
                </p>
              </div>

              {/* Tabs */}
              <div className={`flex p-2 rounded-2xl shadow-inner ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <button
                  onClick={() => handleTabChange('TEACHER')}
                  className={`px-8 py-3 rounded-xl text-sm font-black transition-all duration-300 ${activeTab === 'TEACHER'
                    ? 'bg-cyan-500 text-white shadow-[0_4px_0_rgb(6,182,212)]'
                    : `${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}`}
                >
                  TEACHERS 👩‍🏫
                </button>
                <button
                  onClick={() => handleTabChange('ADMIN')}
                  className={`px-8 py-3 rounded-xl text-sm font-black transition-all duration-300 ${activeTab === 'ADMIN'
                    ? 'bg-pink-500 text-white shadow-[0_4px_0_rgb(236,72,153)]'
                    : `${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}`}
                >
                  ADMIN 🏫
                </button>
              </div>
            </div>

            {/* Content List */}
            <div className="flex flex-col gap-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-6">
                  <div className={`w-16 h-16 border-8 border-dashed rounded-full animate-spin ${isDark ? 'border-cyan-500/20 border-t-cyan-500' : 'border-cyan-100 border-t-cyan-500'}`}></div>
                  <p className={`text-lg font-black uppercase tracking-widest ${isDark ? 'text-cyan-500' : 'text-cyan-600'}`}>Reading the wall...</p>
                </div>
              ) : filteredAnnouncements.length === 0 ? (
                <div className={`flex flex-col items-center justify-center py-24 px-8 text-center rounded-[40px] border-4 border-dashed transition-all ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-100'}`}>
                  <div className="p-6 bg-cyan-500/10 rounded-full mb-6 animate-bounce">
                    <Bell className="w-12 h-12 text-cyan-500" />
                  </div>
                  <h3 className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>Nothing new here! ✨</h3>
                  <p className={`text-base font-bold max-w-xs mt-3 opacity-60 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    There are no announcements from {activeTab === 'TEACHER' ? 'your teachers' : 'the school admin'} right now.
                  </p>
                </div>
              ) : (
                filteredAnnouncements.map((announcement, index) => (
                  <div
                    key={announcement._id || index}
                    className={`group rounded-[32px] p-8 relative border-4 transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl ${announcement.isPinned
                      ? 'border-yellow-400 bg-yellow-50/10 shadow-[8px_8px_0_rgba(250,204,21,0.2)]'
                      : (isDark ? 'border-slate-800 bg-slate-800/30 hover:border-cyan-500/50' : 'border-white bg-white hover:border-cyan-100')
                      }`}
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  >
                    {/* Pin indicator */}
                    {announcement.isPinned && (
                      <div className="absolute -top-4 left-10 bg-yellow-400 text-white px-5 py-2 rounded-full text-xs font-black shadow-lg">
                        📌 PINNED NOTICE
                      </div>
                    )}

                    <div className="flex flex-col gap-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`px-5 py-2 rounded-2xl text-xs font-black shadow-sm ${announcement.source === 'ADMIN'
                            ? 'bg-pink-100 text-pink-600'
                            : 'bg-cyan-100 text-cyan-600'
                            }`}>
                            {announcement.source === 'ADMIN' ? 'School Admin' : 'Your Teacher'}
                          </span>
                          {announcement.type && (
                            <span className={`px-5 py-2 rounded-2xl text-xs font-black ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>
                              {announcement.type}
                            </span>
                          )}
                          {announcement.subjectName && (
                            <span className="px-5 py-2 rounded-2xl text-xs font-black bg-orange-100 text-orange-600">
                              {announcement.subjectName}
                            </span>
                          )}
                        </div>
                        <div className={`flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-2xl ${isDark ? 'bg-slate-700 text-slate-400' : 'bg-slate-50 text-slate-400'}`}>
                          <Calendar className="w-4 h-4" />
                          {new Date(announcement.issuedDate).toLocaleDateString(undefined, {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h2 className={`text-3xl font-black leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {announcement.title}
                        </h2>
                        <p className={`text-lg leading-relaxed font-bold opacity-80 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          {announcement.message}
                        </p>
                      </div>

                      <div className={`pt-8 border-t-4 border-dashed flex items-center justify-between ${isDark ? 'border-slate-700' : 'border-slate-50'}`}>
                        <div className="flex items-center gap-4">
                          <div className={`w-14 h-14 rounded-3xl flex items-center justify-center font-black text-xl text-white shadow-lg ${announcement.source === 'ADMIN' ? 'bg-pink-500 shadow-pink-200' : 'bg-cyan-500 shadow-cyan-200'
                            }`}>
                            {announcement.issuedBy?.name?.charAt(0)}
                          </div>
                          <div>
                            <p className={`text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                              {announcement.issuedBy?.name}
                            </p>
                            <p className="text-xs font-bold text-cyan-500 uppercase tracking-widest">{announcement.issuedBy?.role}</p>
                          </div>
                        </div>
                        <button className={`p-4 rounded-[20px] transition-all duration-300 hover:rotate-12 ${isDark ? 'bg-slate-700 text-white hover:bg-cyan-600' : 'bg-slate-50 text-slate-300 hover:bg-cyan-500 hover:text-white'}`}>
                          <ChevronRight className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </PageWithSidebar>
  );
}

export default AnnouncementsPage;
