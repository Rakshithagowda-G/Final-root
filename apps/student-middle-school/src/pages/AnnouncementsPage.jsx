import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { Calendar, Bell, ChevronRight } from 'lucide-react';
import { getAnnouncements } from '../lib/api';

function AnnouncementsPage() {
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
      <div className="flex flex-1 min-w-0 h-full p-2 sm:p-4 md:p-6 lg:p-8">
        <div className="w-full h-full bg-slate-50 rounded-2xl shadow-xl flex flex-col overflow-hidden relative">
          <DashboardNavbar />

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 flex flex-col gap-8">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight" style={{ fontFamily: 'Poppins, sans-serif' }}>
                  Announcements
                </h1>
                <p className="text-sm text-gray-500 mt-1 font-medium">
                  Stay updated with the latest news from your school and teachers
                </p>
              </div>

              {/* Tabs */}
              <div className="flex p-1 bg-white rounded-2xl shadow-sm border border-gray-100">
                <button
                  onClick={() => handleTabChange('TEACHER')}
                  className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'TEACHER'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
                >
                  Teachers
                </button>
                <button
                  onClick={() => handleTabChange('ADMIN')}
                  className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'ADMIN'
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
                >
                  Admin
                </button>
              </div>
            </div>

            {/* Content List */}
            <div className="flex flex-col gap-6 pb-10">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500/20 border-t-blue-500"></div>
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Loading Feed...</p>
                </div>
              ) : filteredAnnouncements.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 px-6 text-center bg-white rounded-[32px] border-2 border-dashed border-gray-100">
                  <div className="p-5 bg-blue-50 rounded-full mb-6">
                    <Bell className="w-10 h-10 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">All caught up!</h3>
                  <p className="text-sm text-gray-500 max-w-xs mt-3 font-medium">
                    There are currently no {activeTab === 'TEACHER' ? 'teacher' : 'admin'} announcements for your class.
                  </p>
                </div>
              ) : (
                filteredAnnouncements.map((announcement, index) => (
                  <div
                    key={announcement._id || index}
                    className={`group bg-white rounded-[24px] p-6 sm:p-8 relative border-2 border-transparent transition-all duration-300 hover:shadow-2xl hover:border-blue-100 ${announcement.isPinned ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
                      }`}
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  >
                    {/* Pin indicator */}
                    {announcement.isPinned && (
                      <div className="absolute -top-3 left-8 bg-yellow-400 text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-lg flex items-center gap-1">
                        <span>📌 PINNED</span>
                      </div>
                    )}

                    <div className="flex flex-col gap-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${announcement.source === 'ADMIN'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-blue-100 text-blue-700'
                            }`}>
                            {announcement.source === 'ADMIN' ? 'School Admin' : 'Class Teacher'}
                          </span>
                          {announcement.type && (
                            <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
                              {announcement.type}
                            </span>
                          )}
                          {announcement.subjectName && (
                            <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-orange-100 text-orange-600">
                              {announcement.subjectName}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-400 bg-gray-50 px-3 py-1.5 rounded-xl">
                          <Calendar className="w-4 h-4" />
                          {new Date(announcement.issuedDate).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-extrabold text-gray-900 mb-3 group-hover:text-blue-500 transition-colors">
                          {announcement.title}
                        </h2>
                        <p className="text-base text-gray-600 leading-relaxed font-medium">
                          {announcement.message}
                        </p>
                      </div>

                      <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-200">
                            {announcement.issuedBy?.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{announcement.issuedBy?.name}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{announcement.issuedBy?.role}</p>
                          </div>
                        </div>
                        <button className="p-3 rounded-2xl bg-gray-50 text-gray-400 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                          <ChevronRight className="w-5 h-5" />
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


