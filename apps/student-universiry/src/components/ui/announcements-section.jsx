import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, Bell, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { useDarkMode } from "@/contexts/DarkModeContext";
import { getAnnouncementsHome } from "@/lib/api";

export const AnnouncementsSection = () => {
  const { darkMode } = useDarkMode();
  const [data, setData] = useState({ teacherAnnouncements: [], adminAnnouncements: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Rely on session authentication (no studentId in query)
        const response = await getAnnouncementsHome();
        setData(response || { teacherAnnouncements: [], adminAnnouncements: [] });
      } catch (error) {
        console.error("Error fetching announcements:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const truncate = (str, n) => {
    return (str?.length > n) ? str.substr(0, n - 1) + '...' : str;
  };

  const AnnouncementList = ({ items, source }) => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between mb-1">
        <h3 className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          {source === 'TEACHER' ? 'Teacher Announcements' : 'Admin Announcements'}
        </h3>
        {items.length > 0 && (
          <Link
            to={`/announcements?tab=${source?.toLowerCase()}`}
            className="text-[10px] font-bold text-blue-500 hover:text-blue-400 transition-colors"
          >
            View More
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className={`flex items-center gap-2 py-3 px-4 rounded-xl border border-dashed ${darkMode ? 'border-gray-800 text-gray-400' : 'border-gray-200 text-gray-500'}`}>
          <AlertCircle className="w-4 h-4" />
          <p className="text-[10px]">No announcements</p>
        </div>
      ) : (
        items.map((announcement, index) => (
          <Link
            key={announcement._id || index}
            to={`/announcements?tab=${source?.toLowerCase()}`}
            className={`relative w-full rounded-xl p-3 pl-4 border shadow-sm hover:shadow-md transition-all overflow-hidden flex-shrink-0 ${darkMode ? 'bg-[#0F172A] border-gray-800' : 'bg-slate-50 border-gray-100'}`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${announcement.isPinned ? 'bg-yellow-500' : (source === 'TEACHER' ? 'bg-indigo-500' : 'bg-blue-500')}`} />
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <h4 className={`text-[11px] font-bold leading-tight truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {announcement.title}
                  </h4>
                  {announcement.isPinned && <span className="text-yellow-500 text-[10px] flex-shrink-0">📌</span>}
                </div>
                {/* Type Badge */}
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-tighter flex-shrink-0 ${announcement.type === 'Important' ? 'bg-red-500/10 text-red-500' :
                  announcement.type === 'Academic' ? 'bg-blue-500/10 text-blue-500' :
                    'bg-gray-500/10 text-gray-500'
                  }`}>
                  {announcement.type}
                </span>
              </div>

              <p className={`text-[10px] line-clamp-2 leading-relaxed ${darkMode ? 'text-gray-400' : 'text-slate-600'}`}>
                {truncate(announcement.message, 60)}
              </p>

              <div className={`flex items-center justify-between mt-1 text-[9px] ${darkMode ? 'text-gray-500' : 'text-slate-500'}`}>
                <div className="flex items-center gap-1.5 ">
                  <span className="font-semibold text-blue-500">{announcement.issuedBy?.name}</span>
                  {announcement.subjectName && (
                    <>
                      <span>•</span>
                      <span className="text-orange-500 font-medium">{announcement.subjectName}</span>
                    </>
                  )}
                </div>
                <span>{new Date(announcement.issuedDate).toLocaleDateString()}</span>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  );

  return (
    <div className={`w-full h-full rounded-[24px] p-6 flex flex-col ${darkMode ? 'bg-[#111c44] text-white' : 'bg-white text-slate-900'} shadow-xl border ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Bell className="w-5 h-5 text-blue-500" />
          </div>
          <h2 className="text-lg font-bold">Announcements</h2>
        </div>
        <Link
          to="/announcements"
          className="p-1.5 rounded-lg bg-gray-500/5 hover:bg-gray-500/10 transition-colors"
          title="View All"
        >
          <ArrowRight className="w-4 h-4 text-gray-400" />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 scrollbar-hide">
        <div className="flex flex-col gap-6">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500/50" />
            </div>
          ) : (
            <>
              <AnnouncementList items={data.teacherAnnouncements} source="TEACHER" />
              <div className={`w-full h-px ${darkMode ? 'bg-gray-800' : 'bg-gray-100'}`} />
              <AnnouncementList items={data.adminAnnouncements} source="ADMIN" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};


