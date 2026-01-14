import React, { useState, useEffect } from 'react';
import {
  BookOpen, CalendarClock, FileCheck, GraduationCap,
  AlertCircle, Bell, Megaphone, MapPin, Upload
} from 'lucide-react';
import api from '../../../../lib/api';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    classes: 0, sessions: 0, pendingReviews: 0, upcomingExams: 0
  });
  const [timetable, setTimetable] = useState([]);
  const [actions, setActions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsRes, timetableRes, actionsRes, notificationsRes, announcementsRes] = await Promise.all([
          api.get('/teacher/home/stats'),
          api.get('/teacher/home/timetable/today'),
          api.get('/teacher/home/pending-actions'),
          api.get('/teacher/home/notifications'),
          api.get('/teacher/home/announcements')
        ]);

        if (statsRes.data.success) setStats(statsRes.data.data);
        if (timetableRes.data.success) setTimetable(timetableRes.data.data);
        if (actionsRes.data.success) setActions(actionsRes.data.data);
        if (notificationsRes.data.success) setNotifications(notificationsRes.data.data);
        if (announcementsRes.data.success) setAnnouncements(announcementsRes.data.data);

      } catch (error) {
        console.error("Home Data Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p className="text-gray-500">Overview of your academic activities today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Classes" value={stats.classes} icon={BookOpen} color="bg-blue-100 text-blue-600" />
        <StatCard title="Today's Sessions" value={stats.sessions} icon={CalendarClock} color="bg-purple-100 text-purple-600" />
        <StatCard title="Pending Reviews" value={stats.pendingReviews} icon={FileCheck} color="bg-orange-100 text-orange-600" />
        <StatCard title="Upcoming Exams" value={stats.upcomingExams} icon={GraduationCap} color="bg-green-100 text-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">

          {/* Today's Schedule */}
          <SectionCard title="Today's Teaching Schedule" icon={CalendarClock}>
            {timetable.length === 0 ? (
              <EmptyState message="No classes scheduled for today." />
            ) : (
              <div className="space-y-3">
                {timetable.map((session, idx) => (
                  <div key={session._id || idx} className="flex items-center p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-shrink-0 w-16 text-center">
                      <p className="font-semibold text-gray-800">{session.startTime}</p>
                      <p className="text-xs text-gray-500">{session.endTime}</p>
                    </div>
                    <div className="w-px h-10 bg-gray-200 mx-4"></div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{session.subjectId?.name || "Subject"}</h4>
                      <p className="text-sm text-gray-500">{session.classId?.name || "Class"} • {session.mode}</p>
                    </div>
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <MapPin size={14} /> {session.room || "N/A"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Action Required */}
          <SectionCard title="Action Required" icon={AlertCircle}>
            {actions.length === 0 ? (
              <EmptyState message="You're all caught up! No pending actions." />
            ) : (
              <div className="space-y-3">
                {actions.map((action, idx) => (
                  <div key={`${action.type}-${action.id || idx}`} className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-2 rounded-full shadow-sm text-red-500">
                        {action.type === 'REVIEW' ? <FileCheck size={20} /> : <Upload size={20} />}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{action.title}</h4>
                        <p className="text-sm text-red-600 font-medium">
                          {action.count} Items
                          {action.deadline && ` • Due: ${new Date(action.deadline).toLocaleDateString()}`}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(action.link || '/')}
                      className="px-4 py-2 bg-white text-gray-700 text-sm font-medium border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">

          {/* Notifications */}
          <SectionCard title="Notifications" icon={Bell}>
            {notifications.length === 0 ? (
              <EmptyState message="No new notifications." />
            ) : (
              <div className="space-y-3">
                {notifications.map((notif, idx) => (
                  <div key={idx} className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg">
                    <div className="flex gap-2">
                      <AlertCircle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-800">{notif.message}</p>
                        <p className="text-xs text-gray-500 mt-1">{new Date(notif.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          {/* Announcements */}
          <SectionCard title="Admin Announcements" icon={Megaphone}>
            {announcements.length === 0 ? (
              <EmptyState message="No announcements." />
            ) : (
              <div className="space-y-4">
                {announcements.map((ann, idx) => (
                  <div key={ann._id || idx} className="border-b last:border-0 pb-3 last:pb-0">
                    <h5 className="text-sm font-medium text-gray-900 line-clamp-1">{ann.title}</h5>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">{ann.message || ann.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                        {new Date(ann.createdAt).toLocaleDateString()}
                      </span>
                      {ann.isPinned && <span className="text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">Pinned</span>}
                    </div>
                  </div>
                ))}
                <button className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium mt-2">
                  View All
                </button>
              </div>
            )}
          </SectionCard>

        </div>
      </div>
    </div>
  );
};

// Helper Components
const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-4 rounded-xl border shadow-sm flex items-center gap-4">
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const SectionCard = ({ title, icon: Icon, children }) => (
  <div className="bg-white p-6 rounded-xl border shadow-sm">
    <div className="flex items-center gap-2 mb-4 border-b pb-3">
      <Icon size={20} className="text-gray-400" />
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    </div>
    {children}
  </div>
);

const EmptyState = ({ message }) => (
  <div className="text-center py-6">
    <p className="text-gray-400 text-sm">{message}</p>
  </div>
);

export default HomePage;
