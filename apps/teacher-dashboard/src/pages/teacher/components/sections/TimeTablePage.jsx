import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Users, BookOpen } from 'lucide-react';
import api from '../../../../lib/api';

const TimeTablePage = () => {
  const [schedule, setSchedule] = useState({ today: [], tomorrow: [], upcoming: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        const response = await api.get('/teacher/timetable');
        if (response.data.success) {
          setSchedule(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching schedule:', err);
        setError('Failed to load teaching schedule');
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const ScheduleCard = ({ session, variant }) => {
    const colors = {
      today: 'border-l-4 border-blue-500 bg-blue-50/30',
      tomorrow: 'border-l-4 border-emerald-500 bg-emerald-50/30',
      upcoming: 'border-l-4 border-purple-500 bg-purple-50/30'
    };

    return (
      <div className={`p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 mb-4 ${colors[variant]}`}>
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <BookOpen size={18} className="text-blue-600" />
            </div>
            <h4 className="font-bold text-gray-800 text-lg">{session.subjectName}</h4>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${session.mode === 'ONLINE' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
            }`}>
            {session.mode}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Clock size={16} className="text-gray-400" />
            <span className="text-sm font-medium">{session.startTime} - {session.endTime}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Users size={16} className="text-gray-400" />
            <span className="text-sm font-medium">{session.className}</span>
          </div>
          {session.room && (
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin size={16} className="text-gray-400" />
              <span className="text-sm font-medium">{session.room}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-600">
            <CalendarIcon size={16} className="text-gray-400" />
            <span className="text-sm font-medium">{formatDate(session.date)}</span>
          </div>
        </div>
      </div>
    );
  };

  const ScheduleSection = ({ title, sessions, variant, icon: Icon }) => (
    <div className="mb-10 animate-fade-in-up">
      <div className="flex items-center gap-3 mb-6">
        <div className={`p-2 rounded-xl bg-white shadow-sm border border-gray-100`}>
          <Icon size={24} className={variant === 'today' ? 'text-blue-600' : variant === 'tomorrow' ? 'text-emerald-600' : 'text-purple-600'} />
        </div>
        <h3 className="text-xl font-extrabold text-gray-800 flex items-center gap-2">
          {title}
          <span className="text-sm font-bold px-2 py-0.5 bg-gray-100 text-gray-500 rounded-lg">
            {sessions.length}
          </span>
        </h3>
      </div>
      {sessions.length === 0 ? (
        <div className="p-8 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-200 text-center text-gray-500 italic">
          No sessions scheduled
        </div>
      ) : (
        sessions.map((session) => (
          <ScheduleCard key={session._id} session={session} variant={variant} />
        ))
      )}
    </div>
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium animate-pulse">Loading your schedule...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4 p-8 bg-red-50 rounded-3xl border border-red-100">
      <div className="p-4 bg-white rounded-full shadow-sm">
        <CalendarIcon size={48} className="text-red-500" />
      </div>
      <h2 className="text-2xl font-bold text-gray-800">Something went wrong</h2>
      <p className="text-red-600 text-center max-w-md">{error}</p>
      <button onClick={() => window.location.reload()} className="mt-4 px-6 py-2 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-200">
        Try Again
      </button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-2">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-gray-900 mb-2">My Teaching Schedule</h1>
        <p className="text-gray-500 text-lg font-medium">Manage and view your upcoming class sessions.</p>
      </div>

      <ScheduleSection title="Today's Classes" sessions={schedule.today} variant="today" icon={CalendarIcon} />
      <ScheduleSection title="Tomorrow's Schedule" sessions={schedule.tomorrow} variant="tomorrow" icon={Clock} />
      <ScheduleSection title="Upcoming Sessions" sessions={schedule.upcoming} variant="upcoming" icon={CalendarIcon} />

      <style jsx>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.6s ease-out forwards;
                }
            `}</style>
    </div>
  );
};

export default TimeTablePage;
