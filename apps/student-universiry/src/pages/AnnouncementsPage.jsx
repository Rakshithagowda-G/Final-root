import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import { getAnnouncements } from '../lib/api';
import { Bell, Calendar } from 'lucide-react';

function AnnouncementsPage() {
  const { darkMode } = useDarkMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab')?.toUpperCase() || 'TEACHER';

  const [data, setData] = useState({ teacherAnnouncements: [], adminAnnouncements: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Rely on session authentication (no studentId in query)
        const response = await getAnnouncements();
        setData(response || { teacherAnnouncements: [], adminAnnouncements: [] });
      } catch (error) {
        console.error('Error fetching announcements:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
      <div className="flex flex-1 min-w-0 h-full p-2 sm:p-3 md:p-4 lg:p-6">
        <div
          className={`w-full h-full rounded-2xl shadow-xl flex flex-col overflow-hidden relative ${!darkMode ? 'bg-slate-50' : 'bg-[#0F172A]'}`}
        >
          <DashboardNavbar />

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex flex-col gap-6">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  Announcements
                </h1>
                <p className={`text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Stay updated with the latest news from your school and teachers
                </p>
              </div>

              {/* Tabs */}
              <div className={`flex p-1 rounded-xl ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <button
                  onClick={() => handleTabChange('TEACHER')}
                  className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'TEACHER'
                    ? (darkMode ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-blue-600 shadow-sm')
                    : (darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')}`}
                >
                  Teachers
                </button>
                <button
                  onClick={() => handleTabChange('ADMIN')}
                  className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'ADMIN'
                    ? (darkMode ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-blue-600 shadow-sm')
                    : (darkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900')}`}
                >
                  Admin
                </button>
              </div>
            </div>

            {/* Content List */}
            <div className="flex flex-col gap-4 pb-10">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500/20 border-t-blue-500"></div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Fetching announcements...</p>
                </div>
              ) : filteredAnnouncements.length === 0 ? (
                <div className={`flex flex-col items-center justify-center py-20 px-6 text-center rounded-3xl border-2 border-dashed ${darkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-slate-100'}`}>
                  <div className="p-4 bg-blue-500/10 rounded-full mb-4">
                    <Bell className="w-8 h-8 text-blue-500" />
                  </div>
                  <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>No announcements found</h3>
                  <p className={`text-sm max-w-xs mt-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    There are currently no {activeTab === 'TEACHER' ? 'teacher' : 'admin'} announcements for your class.
                  </p>
                </div>
              ) : (
                filteredAnnouncements.map((announcement, index) => (
                  <div
                    key={announcement._id || index}
                    className={`group rounded-2xl p-6 relative border transition-all duration-300 hover:shadow-xl hover:translate-y-[-2px] ${announcement.isPinned
                      ? (darkMode ? 'bg-slate-800/50 border-yellow-500/50 shadow-yellow-500/5' : 'bg-yellow-50/50 border-yellow-200 shadow-yellow-500/5')
                      : (darkMode ? 'bg-slate-800/30 border-slate-700 hover:border-blue-500/50' : 'bg-white border-slate-100 hover:border-blue-200')
                      }`}
                  >
                    {/* Pin indicator */}
                    {announcement.isPinned && (
                      <div className="absolute -top-2 -left-2 bg-yellow-500 text-white p-1.5 rounded-lg shadow-lg rotate-[-12deg]">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474s-4.335 4.335-5.708 5.708l4.243 4.243-1.06 1.06-4.243-4.242-2.122 2.121a.75.75 0 01-1.06 0l-3.536-3.536a.75.75 0 010-1.06l2.121-2.122-4.242-4.242 1.06-1.06 4.243 4.243 5.708-5.708z" />
                        </svg>
                      </div>
                    )}

                    <div className="flex flex-col gap-4">
                      {/* Header row */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${announcement.source === 'ADMIN'
                            ? 'bg-purple-500/10 text-purple-500'
                            : 'bg-blue-500/10 text-blue-500'
                            }`}>
                            {announcement.source === 'ADMIN' ? 'School Admin' : 'Class Teacher'}
                          </div>
                          {announcement.type && (
                            <div className={`px-3 py-1.5 rounded-full text-xs font-bold bg-slate-500/10 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                              {announcement.type}
                            </div>
                          )}
                          {announcement.subjectName && (
                            <div className="px-3 py-1.5 rounded-full text-xs font-bold bg-orange-500/10 text-orange-500">
                              {announcement.subjectName}
                            </div>
                          )}
                        </div>
                        <div className={`flex items-center gap-1.5 text-xs font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(announcement.issuedDate).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>

                      {/* Title and Message */}
                      <div>
                        <h2 className={`text-xl font-extrabold mb-2 transition-colors group-hover:text-blue-500 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          {announcement.title}
                        </h2>
                        <div className={`text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                          {announcement.message}
                        </div>
                      </div>

                      {/* Footer row */}
                      <div className={`pt-4 border-t ${darkMode ? 'border-slate-700' : 'border-slate-100'} flex items-center justify-between`}>
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${darkMode ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
                            {announcement.issuedBy?.name?.charAt(0) || 'S'}
                          </div>
                          <div>
                            <p className={`text-xs font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                              {announcement.issuedBy?.name}
                            </p>
                            <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                              {announcement.issuedBy?.role}
                            </p>
                          </div>
                        </div>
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


