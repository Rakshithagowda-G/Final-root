import React, { useState, useEffect } from 'react';
import './EventPage.css';
import { Calendar } from '../components/ui/calendar';
import { AnimatedRadialChart } from '../components/AnimatedRadialChart';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import { useSearchParams } from 'react-router-dom';
import { getTodayEvents, getUpcomingEvents, getTomorrowClasses } from '../lib/api';

const EventPage = () => {
  const { darkMode } = useDarkMode();
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get('studentId') || 'STU001';

  const [todayEvents, setTodayEvents] = useState([]);
  const [tomorrowEvents, setTomorrowEvents] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loadingToday, setLoadingToday] = useState(true);
  const [loadingTomorrow, setLoadingTomorrow] = useState(true);
  const [loadingUpcoming, setLoadingUpcoming] = useState(true);
  const [errorToday, setErrorToday] = useState(null);
  const [errorUpcoming, setErrorUpcoming] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchTodayEvents = async () => {
      try {
        setLoadingToday(true);
        const data = await getTodayEvents();
        setTodayEvents(data);
      } catch (err) {
        console.error('Error fetching today events:', err);
        setErrorToday('Failed to load today\'s events');
      } finally {
        setLoadingToday(false);
      }
    };

    const fetchTomorrowEvents = async () => {
      try {
        setLoadingTomorrow(true);
        const data = await getTomorrowClasses();
        setTomorrowEvents(data);
      } catch (err) {
        console.error('Error fetching tomorrow events:', err);
      } finally {
        setLoadingTomorrow(false);
      }
    };

    const fetchUpcomingEvents = async () => {
      try {
        setLoadingUpcoming(true);
        const data = await getUpcomingEvents();
        setUpcomingEvents(data);
      } catch (err) {
        console.error('Error fetching upcoming events:', err);
        setErrorUpcoming('Failed to load upcoming events');
      } finally {
        setLoadingUpcoming(false);
      }
    };

    fetchTodayEvents();
    fetchTomorrowEvents();
    fetchUpcomingEvents();
  }, [studentId]);

  // Helper: Parse time string "HH:mm" to numeric hours (0-24)
  const parseTime = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours + (minutes || 0) / 60;
  };

  // Helper: Format date string to "January 5, 2021"
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  // Map Today Events to schedule items for the timeline
  const scheduleItems = todayEvents.map((event, index) => {
    const start = parseTime(event.startTime);
    const end = parseTime(event.endTime);
    // 7 AM is start, each hour is 72px, padding top is 12px
    const top = 12 + (start - 7) * 72;
    const height = Math.max((end - start) * 72, 48); // Min height 48px

    const variants = ['red', 'green', 'orange', 'blue', 'purple'];

    // basic collision avoidance (horizontal shift)
    const left = (index % 2) * 60;
    const right = 100 - (index % 2) * 40;

    return {
      id: `event-${index}`,
      title: event.subjectName,
      subtitle: `${event.teacherName} (${event.mode})`,
      variant: variants[index % variants.length],
      style: {
        top: `${top}px`,
        height: `${height}px`,
        left: `${left}px`,
        right: `${right}px`,
        minHeight: '60px'
      }
    };
  });

  return (
    <PageWithSidebar>
      <div className="flex flex-1 min-w-0 h-full p-2 sm:p-3 md:p-4 lg:p-2 xl:p-6 @[media(min-width:1024px)_and_(max-width:1366px)]:p-4">
        <div
          className={`w-full h-full rounded-xl shadow-lg flex flex-col overflow-hidden relative ${!darkMode ? 'bg-slate-100' : ''}`}
          style={darkMode ? {
            backgroundImage: "url('/img/body-background.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          } : {}}
        >
          <DashboardNavbar />
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6 lg:p-4 xl:p-6 relative scrollbar-hide @[media(min-width:1024px)_and_(max-width:1366px)]:p-4">
            <div className={`event-page-container flex flex-col gap-6 lg:gap-4 xl:gap-6 @[media(min-width:1024px)_and_(max-width:1366px)]:gap-4 ${darkMode ? 'dark-mode' : ''}`}>

              {/* Ongoing Class Section */}
              <section className={`event-ongoing-section rounded-xl shadow-sm p-5 lg:p-4 xl:p-5 w-full ${darkMode ? 'bg-[#111c44]' : 'bg-white'}`}>
                <h1 className="event-section-title">Today's Classes</h1>
                <div className="flex gap-4 lg:gap-3 xl:gap-4 overflow-x-auto no-scrollbar py-2">
                  {loadingToday ? (
                    <div className="p-4 text-slate-500">Loading today's classes...</div>
                  ) : errorToday ? (
                    <div className="p-4 text-red-500">{errorToday}</div>
                  ) : todayEvents.length === 0 ? (
                    <div className="p-4 text-slate-500">No classes scheduled today</div>
                  ) : (
                    todayEvents.map((event, index) => {
                      const variants = ['ui', 'fullstack', 'marketing', 'app'];
                      const progressColors = ['green', 'orange', 'blue', 'purple'];
                      return (
                        <div
                          key={index}
                          onClick={() => {
                            setSelectedClass({ ...event, title: 'Today\'s Class' });
                            setIsModalOpen(true);
                          }}
                          className={`event-ongoing-card event-card-${variants[index % variants.length]} min-w-[260px] md:min-w-[300px] lg:min-w-[240px] xl:min-w-[300px] flex-shrink-0 cursor-pointer hover:scale-105 transition-all duration-300 ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}
                        >
                          <div className="event-ongoing-header">
                            <div className="event-ongoing-percentage font-bold text-xs opacity-70 uppercase tracking-wider">{event.startTime} - {event.endTime}</div>
                            <span className="event-ongoing-arrow">›</span>
                          </div>
                          <div className="mt-1">
                            <div className="event-ongoing-name font-bold text-lg leading-tight mb-1">{event.subjectName}</div>
                            <div className="text-xs opacity-60 font-medium mb-3">{event.teacherName} ({event.mode})</div>
                          </div>
                          <div className="event-ongoing-progress mt-auto">
                            <div className={`event-ongoing-progress-bar event-progress-${progressColors[index % progressColors.length]}`}></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              <div className="flex flex-col xl:flex-row gap-6 lg:gap-4 xl:gap-6">
                {/* Today Schedule Section */}
                <section className={`event-today-section rounded-xl shadow-sm p-5 lg:p-4 xl:p-5 w-full xl:w-[65%] ${darkMode ? 'bg-[#141E5A] text-white' : 'bg-white'}`}>
                  <h2 className="event-section-title">Timeline</h2>
                  {loadingToday ? (
                    <div className="flex items-center justify-center py-20">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  ) : errorToday ? (
                    <div className="text-red-500 py-20 text-center">{errorToday}</div>
                  ) : todayEvents.length === 0 ? (
                    <div className="text-slate-500 py-20 text-center">No classes scheduled for today</div>
                  ) : (
                    <div className="event-today-timeline">
                      <div className="event-time-labels">
                        {timeSlots.map((slot) => (
                          <div key={slot} className="event-time-label">{slot}</div>
                        ))}
                      </div>
                      <div className="event-schedule-items">
                        <div className="event-timeline-grid">
                          {timeSlots.map((slot) => (
                            <div key={slot} className="event-timeline-line"></div>
                          ))}
                        </div>
                        {scheduleItems.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => {
                              const originalEvent = todayEvents.find(e => e.subjectName === item.title);
                              setSelectedClass({ ...originalEvent, title: 'Session Details' });
                              setIsModalOpen(true);
                            }}
                            className={`event-schedule-item event-schedule-${item.variant} cursor-pointer hover:z-10 hover:scale-[1.02] transition-all duration-300 ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}
                            style={item.style}
                          >
                            <div className="event-schedule-content">
                              <div className="event-schedule-header">
                                <span className="event-schedule-title">{item.title}</span>
                                <span className="event-schedule-menu">⋯</span>
                              </div>
                              <span className="event-schedule-subtitle">{item.subtitle}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <div className="flex flex-col gap-6 lg:gap-4 xl:gap-6 w-full xl:w-[35%]">
                  {/* Tomorrow's Schedule Section */}
                  <section className={`event-upcoming-section rounded-xl shadow-sm p-5 lg:p-4 xl:p-5 flex flex-col gap-5 lg:gap-4 xl:gap-5 ${darkMode ? 'bg-[#141E5A] text-white' : 'bg-white'}`}>
                    <div className="event-upcoming-header">
                      <h2 className="event-section-title">Tomorrow's Classes</h2>
                    </div>
                    <div className="event-upcoming-list">
                      {loadingTomorrow ? (
                        <div className="p-4 text-slate-500">Loading tomorrow's classes...</div>
                      ) : tomorrowEvents.length === 0 ? (
                        <div className="p-4 text-slate-500 text-center">No classes scheduled for tomorrow</div>
                      ) : (
                        tomorrowEvents.map((event, index) => {
                          const variants = ['ui', 'fullstack', 'marketing', 'app'];
                          const progressColors = ['green', 'orange', 'blue', 'purple'];
                          return (
                            <div
                              key={index}
                              onClick={() => {
                                setSelectedClass({ ...event, title: 'Tomorrow\'s Class' });
                                setIsModalOpen(true);
                              }}
                              className={`event-ongoing-card event-card-${variants[index % variants.length]} w-full cursor-pointer hover:scale-[1.02] transition-all duration-300 ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}
                              style={{ padding: '20px' }}
                            >
                              <div className="event-ongoing-header">
                                <div className="event-ongoing-percentage font-bold text-xs opacity-70 uppercase tracking-wider">{event.startTime} - {event.endTime}</div>
                                <span className="event-ongoing-arrow">›</span>
                              </div>
                              <div className="mt-1">
                                <div className="event-ongoing-name font-bold text-base leading-tight mb-1 capitalize">{event.subjectName}</div>
                                <div className="text-xs opacity-60 font-medium mb-3">{event.teacherName} ({event.mode})</div>
                              </div>
                              <div className="event-ongoing-progress mt-auto">
                                <div className={`event-ongoing-progress-bar event-progress-${progressColors[index % progressColors.length]}`}></div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </section>

                  {/* Upcoming Schedule Section */}
                  <section className={`event-upcoming-section rounded-xl shadow-sm p-5 lg:p-4 xl:p-5 flex flex-col gap-5 lg:gap-4 xl:gap-5 ${darkMode ? 'bg-[#141E5A] text-white' : 'bg-white'}`}>
                    <div className="event-upcoming-header">
                      <h2 className="event-section-title">Upcoming Schedule</h2>
                    </div>
                    <div className="event-upcoming-list">
                      {loadingUpcoming ? (
                        <div className="p-4 text-slate-500">Loading upcoming classes...</div>
                      ) : errorUpcoming ? (
                        <div className="p-4 text-red-500">{errorUpcoming}</div>
                      ) : upcomingEvents.length === 0 ? (
                        <div className="p-4 text-slate-500 text-center">No upcoming classes</div>
                      ) : (
                        upcomingEvents.map((event, index) => {
                          const variants = ['ui', 'fullstack', 'marketing', 'app'];
                          const progressColors = ['green', 'orange', 'blue', 'purple'];
                          return (
                            <div
                              key={index}
                              onClick={() => {
                                setSelectedClass({ ...event, title: 'Upcoming Class' });
                                setIsModalOpen(true);
                              }}
                              className={`event-ongoing-card event-card-${variants[index % variants.length]} w-full cursor-pointer hover:scale-[1.02] transition-all duration-300 ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}
                              style={{ padding: '20px' }}
                            >
                              <div className="event-ongoing-header">
                                <div className="event-ongoing-percentage font-bold text-[10px] opacity-70 uppercase tracking-tighter">
                                  {formatDate(event.date)} | {event.startTime}
                                </div>
                                <span className="event-ongoing-arrow">›</span>
                              </div>
                              <div className="mt-1">
                                <div className="event-ongoing-name font-bold text-sm md:text-base leading-tight mb-1 capitalize">{event.subjectName}</div>
                                <div className="text-[10px] md:text-xs opacity-60 font-medium mb-3">{event.teacherName} ({event.mode})</div>
                              </div>
                              <div className="event-ongoing-progress mt-auto">
                                <div className={`event-ongoing-progress-bar event-progress-${progressColors[index % progressColors.length]}`}></div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </section>
                </div>
              </div>

              {/* Class Details Modal */}
              {isModalOpen && selectedClass && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                  <div
                    className={`relative w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-zoom-in ${darkMode ? 'bg-[#111c44] text-white' : 'bg-white text-slate-900'}`}
                  >
                    {/* Modal Header Overlay */}
                    <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-blue-600 to-purple-600 opacity-20 -z-10"></div>

                    <div className="p-8">
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase mb-2 inline-block ${darkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                            {selectedClass.title || 'Class Details'}
                          </span>
                          <h2 className="text-3xl font-bold tracking-tight">{selectedClass.subjectName}</h2>
                        </div>
                        <button
                          onClick={() => setIsModalOpen(false)}
                          className={`p-2 rounded-full transition-colors ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`}
                        >
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>
                      </div>

                      <div className="space-y-6">
                        <div className={`flex items-center gap-4 p-4 rounded-2xl ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}>
                          <div className={`p-3 rounded-xl ${darkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                            <Users size={24} className={darkMode ? 'text-blue-400' : 'text-blue-600'} />
                          </div>
                          <div>
                            <p className="text-xs font-semibold opacity-60 uppercase tracking-widest">Instructor</p>
                            <p className="text-lg font-bold">{selectedClass.teacherName}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className={`p-4 rounded-2xl ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}>
                            <div className="flex items-center gap-2 mb-2 opacity-60">
                              <CalendarIcon />
                              <span className="text-xs font-semibold uppercase tracking-widest">Date</span>
                            </div>
                            <p className="font-bold">{selectedClass.date ? formatDate(selectedClass.date) : 'Today'}</p>
                          </div>

                          <div className={`p-4 rounded-2xl ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}>
                            <div className="flex items-center gap-2 mb-2 opacity-60">
                              <ClockIcon />
                              <span className="text-xs font-semibold uppercase tracking-widest">Time</span>
                            </div>
                            <p className="font-bold">{selectedClass.startTime} - {selectedClass.endTime}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className={`p-4 rounded-2xl ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}>
                            <div className="flex items-center gap-2 mb-2 opacity-60">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 2v20M2 12h20" /></svg>
                              <span className="text-xs font-semibold uppercase tracking-widest">Mode</span>
                            </div>
                            <p className="font-bold">{selectedClass.mode}</p>
                          </div>

                          {selectedClass.room && (
                            <div className={`p-4 rounded-2xl ${darkMode ? 'bg-[#1b254b]' : 'bg-slate-50'}`}>
                              <div className="flex items-center gap-2 mb-2 opacity-60">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                                <span className="text-xs font-semibold uppercase tracking-widest">Location</span>
                              </div>
                              <p className="font-bold">{selectedClass.room}</p>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => setIsModalOpen(false)}
                          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-lg shadow-blue-600/25 transition-all active:scale-[0.98] mt-4"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageWithSidebar>
  );
};

const timeSlots = ['7 AM', '8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM'];

const legendItems = [
  { label: 'Design', color: '#0bb885' },
  { label: 'Developer', color: '#f59e0b' },
  { label: 'Soft Skill', color: '#f97316' },
  { label: 'Science', color: '#ef4444' },
];

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const Users = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export default EventPage;

