import React, { useState, useEffect } from 'react';
import {
  BookOpen, CalendarClock, FileCheck, GraduationCap,
  AlertCircle, Bell, Megaphone, MapPin, Upload,
  ChevronRight, ArrowUpRight, Inbox, Filter,
  Video, ClipboardCheck, Plus, MessageSquare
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
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-4 border-blue-50 border-t-blue-600 animate-spin"></div>
          </div>
          <p className="text-gray-500 text-sm font-medium animate-pulse">Loading Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto pb-6 px-2 sm:px-4">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Teacher Dashboard</h1>
          <p className="text-gray-500 text-sm font-medium">Overview of your classes, tasks, and announcements</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 bg-white border border-gray-100 rounded-lg hover:bg-gray-50 transition-all shadow-sm text-gray-400 hover:text-blue-600">
            <Filter size={16} />
          </button>
          <div className="h-8 w-[1px] bg-gray-200 mx-1 hidden md:block"></div>
          <div className="text-right hidden md:block">
            <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none">Status</p>
            <p className="text-xs font-bold text-green-600 flex items-center gap-1 mt-1 justify-end">
              <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"></span>
              Synced
            </p>
          </div>
        </div>
      </div>

      {/* Quick Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Classes"
          value={stats.classes}
          icon={BookOpen}
          color="blue"
        />
        <StatCard
          title="Today's Sessions"
          value={stats.sessions}
          icon={CalendarClock}
          color="purple"
        />
        <StatCard
          title="Pending Reviews"
          value={stats.pendingReviews}
          icon={FileCheck}
          color="orange"
        />
        <StatCard
          title="Upcoming Exams"
          value={stats.upcomingExams}
          icon={GraduationCap}
          color="green"
        />

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Column (Left: 8/12) */}
        <div className="lg:col-span-8 space-y-5">

          {/* Action Required Section */}
          <SectionContainer
            title="Action Required"
            subtitle="Priority tasks needing attention"
            icon={AlertCircle}
            iconColor="text-orange-500"
            headerAction={
              <span className="text-[10px] font-black px-2 py-0.5 bg-orange-100 text-orange-700 rounded-md uppercase tracking-wider">
                {actions.length} Pending
              </span>
            }
          >
            {actions.length === 0 ? (
              <EmptyState
                message="You're all caught up!"
                submessage="No pending actions required."
                icon={Inbox}
                small
              />
            ) : (
              <div className="space-y-2">
                {actions.map((action, idx) => (
                  <div
                    key={`${action.type}-${action.id || idx}`}
                    className="group flex items-center justify-between p-3 bg-white border border-gray-100 rounded-xl hover:border-blue-200 hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${action.type === 'REVIEW' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'
                        }`}>
                        {action.type === 'REVIEW' ? <FileCheck size={20} /> : <Upload size={20} />}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 group-hover:text-blue-600 text-sm transition-colors">{action.title}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                            {action.count} Items
                          </span>
                          {action.deadline && (
                            <span className="text-[10px] font-medium text-red-400">
                              • Due {new Date(action.deadline).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(action.link || '/')}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-blue-600 transition-all font-bold text-xs shadow-sm"
                    >
                      Review
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SectionContainer>

          {/* Today's Schedule Section */}
          <SectionContainer
            title="Teaching Schedule"
            subtitle="Your sessions for today"
            icon={CalendarClock}
            iconColor="text-blue-500"
          >
            {timetable.length === 0 ? (
              <EmptyState
                message="No classes scheduled for today"
                submessage="Enjoy your preparation time."
                icon={CalendarClock}
                small
              />
            ) : (
              <div className="grid gap-2">
                {timetable.map((session, idx) => (
                  <div
                    key={session._id || idx}
                    className="flex items-center p-3 border border-gray-50 rounded-xl hover:bg-blue-50/20 hover:border-blue-100 transition-all group"
                  >
                    <div className="flex-shrink-0 w-16 text-center">
                      <p className="text-xs font-black text-blue-600 uppercase tracking-tighter">{session.startTime}</p>
                      <p className="text-[9px] font-bold text-gray-300 mt-0.5 uppercase tracking-tighter">{session.endTime}</p>
                    </div>
                    <div className="w-[1.5px] h-8 bg-gray-50 mx-3 group-hover:bg-blue-200 transition-colors"></div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-sm leading-tight">{session.subjectId?.name || "Subject"}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] font-medium text-gray-400">
                          {session.classId?.name || "Target Class"}
                        </span>
                        <span className="text-[9px] text-gray-200">•</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{session.mode}</span>
                      </div>
                    </div>
                    <div className="px-2 py-0.5 bg-gray-50 text-gray-400 text-[10px] font-bold rounded-md flex items-center gap-1 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <MapPin size={10} />
                      {session.room || "N/A"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionContainer>

          {/* Quick Actions Card - Moved here from sidebar */}
          <SectionContainer
            title="Quick Actions"
            subtitle="Frequently used tools"
            icon={Plus}
            iconColor="text-blue-600"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
              <QuickActionButton
                icon={Video}
                label="Create Meeting"
                onClick={() => navigate('/teacher/meetings/create')}
                color="blue"
              />
              <QuickActionButton
                icon={Megaphone}
                label="Add Notice"
                onClick={() => navigate('/teacher/announcements/create')}
                color="purple"
              />
              <QuickActionButton
                icon={ClipboardCheck}
                label="Create Task"
                onClick={() => navigate('/teacher/assignments/create')}
                color="orange"
              />
              <QuickActionButton
                icon={Upload}
                label="Upload Study"
                onClick={() => navigate('/teacher/materials/upload')}
                color="green"
              />
            </div>
          </SectionContainer>

        </div>

        {/* Sidebar Column (Right: 4/12) */}
        <div className="lg:col-span-4 space-y-5">

          {/* Notifications Section */}
          <SectionContainer
            title="Notifications"
            icon={Bell}
            iconColor="text-yellow-500"
            compact
          >
            {notifications.length === 0 ? (
              <EmptyState
                message="Stay alert!"
                submessage="No new notifications."
                icon={Bell}
                small
              />
            ) : (
              <div className="space-y-3">
                {notifications.map((notif, idx) => {
                  const isMessage = notif.type === 'NEW_MESSAGE';
                  return (
                    <div
                      key={idx}
                      onClick={() => isMessage && navigate('/teacher/messages', { state: { chatId: notif.chatId } })}
                      className={`group p-3 bg-gray-50/50 rounded-xl hover:bg-white border border-transparent hover:border-blue-100 transition-all duration-300 ${isMessage ? 'cursor-pointer' : ''}`}
                    >
                      <div className="flex gap-3">
                        {isMessage ? (
                          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-all h-fit">
                            <MessageSquare size={16} />
                          </div>
                        ) : (
                          <div className="h-1.5 w-1.5 bg-yellow-400 rounded-full mt-2 ring-2 ring-yellow-50 flex-shrink-0"></div>
                        )}
                        <div className="flex-1 min-w-0">
                          {isMessage ? (
                            <>
                              <div className="flex justify-between items-start mb-1">
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest leading-none">
                                  New Message • {notif.sender.role}
                                </p>
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tight">
                                  {new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                              <p className="text-xs text-gray-800 font-bold leading-tight mb-1">{notif.sender.name}</p>
                              <p className="text-[11px] text-gray-500 line-clamp-1 italic">"{notif.messagePreview}"</p>
                            </>
                          ) : (
                            <>
                              <p className="text-xs leading-relaxed text-gray-700 font-medium">{notif.message}</p>
                              <p className="text-[9px] text-gray-400 mt-1 font-black uppercase tracking-widest">{new Date(notif.date).toLocaleDateString()}</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionContainer>

          {/* Admin Announcements Section */}
          <SectionContainer
            title="Announcements"
            icon={Megaphone}
            iconColor="text-blue-600"
            compact
          >
            {announcements.length === 0 ? (
              <EmptyState
                message="No news today"
                submessage="Check back for updates."
                icon={Megaphone}
                small
              />
            ) : (
              <div className="space-y-4">
                <div className="relative pl-4 space-y-4 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[1px] before:bg-gray-100">
                  {announcements.map((ann, idx) => (
                    <div key={ann._id || idx} className="relative group">
                      <div className={`absolute -left-[19.5px] top-1.5 h-2 w-2 rounded-full border-2 border-white transition-all duration-300 ${ann.isPinned ? 'bg-blue-600 ring-2 ring-blue-50' : 'bg-gray-200'
                        }`}></div>

                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <h5 className="text-[13px] font-bold text-gray-900 group-hover:text-blue-600 transition-colors leading-tight">{ann.title}</h5>
                          {ann.isPinned && <span className="text-[8px] font-black bg-blue-600 text-white px-1 py-0.5 rounded uppercase tracking-tighter">Pinned</span>}
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-1 leading-relaxed">{ann.message || ann.description}</p>
                        <p className="text-[9px] text-gray-300 mt-1.5 font-bold uppercase tracking-widest">{new Date(ann.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full flex items-center justify-center gap-1 py-2 bg-gray-50/50 text-gray-500 rounded-lg hover:bg-blue-600 hover:text-white transition-all font-black text-[10px] uppercase tracking-widest">
                  View Archive
                  <ChevronRight size={12} />
                </button>
              </div>
            )}
          </SectionContainer>

        </div>
      </div>
    </div>
  );
};

// --- COMPACT REFINED HELPER COMPONENTS ---

const QuickActionButton = ({ icon: Icon, label, onClick, color }) => {
  const colors = {
    blue: 'text-blue-600 bg-blue-50/50 hover:bg-blue-600 border-blue-100',
    purple: 'text-purple-600 bg-purple-50/50 hover:bg-purple-600 border-purple-100',
    orange: 'text-orange-600 bg-orange-50/50 hover:bg-orange-600 border-orange-100',
    green: 'text-green-600 bg-green-50/50 hover:bg-green-600 border-green-100',
  };

  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-300 group hover:text-white hover:shadow-lg active:scale-95 ${colors[color]}`}
    >
      <Icon size={20} className="mb-2 group-hover:scale-110 transition-transform" />
      <span className="text-[10px] font-black uppercase tracking-tight text-center leading-tight">{label}</span>
    </button>
  );
};

const StatCard = ({ title, value, icon: Icon, color, onClick }) => {
  const themes = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100/50' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100/50' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100/50' },
    green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-100/50' },
  };
  const theme = themes[color];

  return (
    <div
      onClick={onClick}
      className={`group bg-white p-6 rounded-2xl border border-gray-50 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-xl transition-all duration-300 ${theme.bg} ${theme.text} group-hover:scale-105`}>
          <Icon size={24} className="stroke-[2.5]" />
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-2">{title}</p>
          <p className="text-3xl font-black text-gray-900 tracking-tight leading-none">{value}</p>
        </div>
      </div>
    </div>
  );
};

const SectionContainer = ({ title, subtitle, icon: Icon, iconColor, children, headerAction, compact }) => (
  <div className={`bg-white rounded-2xl border border-gray-50 shadow-sm overflow-hidden flex flex-col h-auto`}>
    <div className={`px-4 py-3.5 flex items-center justify-between border-b border-gray-50 bg-gray-50/20`}>
      <div className="flex items-center gap-3">
        <div className={`p-1.5 rounded-lg bg-white shadow-sm border border-gray-50 ${iconColor}`}>
          <Icon size={18} />
        </div>
        <div>
          <h3 className="text-sm font-black text-gray-900 tracking-tight leading-none uppercase">{title}</h3>
          {subtitle && <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tight">{subtitle}</p>}
        </div>
      </div>
      {headerAction}
    </div>
    <div className={`p-4 ${compact ? 'max-h-[350px] overflow-y-auto custom-scrollbar' : ''}`}>
      {children}
    </div>
  </div>
);

const EmptyState = ({ message, submessage, icon: Icon, small }) => (
  <div className={`flex flex-col items-center justify-center text-center py-6 px-4 border border-dashed border-gray-100 rounded-xl`}>
    <div className={`mb-2 p-2 bg-gray-50 text-gray-200 rounded-full`}>
      <Icon size={20} strokeWidth={1.5} />
    </div>
    <p className={`font-bold text-gray-900 text-xs`}>{message}</p>
    {submessage && <p className={`text-gray-400 text-[10px] mt-0.5 font-medium`}>{submessage}</p>}
  </div>
);

export default HomePage;
