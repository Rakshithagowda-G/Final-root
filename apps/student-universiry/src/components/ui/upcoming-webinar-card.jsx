import React, { useEffect, useState } from "react";
import { useDarkMode } from "@/contexts/DarkModeContext";
import { Calendar, Clock, Video } from "lucide-react";
import { getStudentMeetings } from "@/lib/api";
export const UpcomingWebinarCard = () => {
  const { darkMode } = useDarkMode();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMeeting = async () => {
      try {
        const response = await getStudentMeetings();
        if (response.success && response.meetings && response.meetings.length > 0) {
          // Meetings are already sorted by startTime ascending from backend
          // We pick the first one which is either live or next scheduled
          setMeeting(response.meetings[0]);
        }
      } catch (error) {
        console.error("Failed to fetch meetings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMeeting();
  }, []);

  if (loading) {
    return (
      <div className={`w-full h-full rounded-[20px] p-6 flex items-center justify-center ${darkMode ? 'bg-[#111c44]' : 'bg-white'} shadow-sm`}>
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-4 bg-gray-300 rounded w-24 mb-2"></div>
          <div className="h-4 bg-gray-300 rounded w-32"></div>
        </div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className={`w-full h-full rounded-[20px] p-6 flex flex-col items-center justify-center text-center ${darkMode ? 'bg-[#111c44] text-white' : 'bg-white text-slate-900'} shadow-sm`}>
        <div className={`p-4 rounded-full mb-4 ${darkMode ? 'bg-[#1b254b]' : 'bg-blue-50'}`}>
          <Video className={`w-8 h-8 ${darkMode ? 'text-blue-400' : 'text-blue-500'}`} />
        </div>
        <p className="font-medium">No meetings scheduled yet.</p>
        <p className={`text-sm mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Enjoy your free time!</p>
      </div>
    );
  }

  const isLive = meeting.status === 'live';
  const isCompleted = meeting.status === 'completed';
  const meetingDate = new Date(meeting.startTime);

  return (
    <div className={`w-full h-full rounded-[20px] p-6 flex flex-col ${darkMode ? 'bg-[#111c44] text-white' : 'bg-white text-slate-900'} shadow-sm transition-all hover:shadow-md`}>
      {/* Illustration Area */}
      <div className={`w-full h-32 rounded-xl mb-6 relative overflow-hidden flex items-center justify-center ${darkMode ? 'bg-[#1b254b]' : 'bg-[#F4F7FE]'}`}>
        {/* Status Badge */}
        <div className="absolute top-3 right-3 z-10">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm ${isLive ? 'bg-red-500 text-white animate-pulse' :
            isCompleted ? 'bg-gray-500 text-white' :
              'bg-blue-500 text-white'
            }`}>
            {meeting.status}
          </span>
        </div>

        <div className="flex flex-col items-center">
          <Video className={`w-12 h-12 mb-2 ${isLive ? 'text-red-500' : 'text-[#585CE5]'}`} />
          {isLive && <p className="text-xs font-bold text-red-500">LIVE NOW</p>}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1">
        <h3 className="text-lg font-bold mb-1 line-clamp-1" title={meeting.title}>{meeting.title}</h3>
        <p className={`text-sm font-medium mb-3 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
          By {meeting.teacherName}
        </p>
        <p className={`text-sm mb-4 leading-relaxed line-clamp-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
          {meeting.description || "Join the class to learn more."}
        </p>

        {/* Date and Duration */}
        <div className="flex items-center gap-4 mb-auto">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${darkMode ? 'bg-[#1b254b] text-white' : 'bg-[#F4F7FE] text-[#585CE5]'}`}>
              <Calendar className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold">{meetingDate.toLocaleDateString()}</span>
              <span className={`text-[10px] ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{meetingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>

          {meeting.endTime && (
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${darkMode ? 'bg-[#1b254b] text-white' : 'bg-[#F4F7FE] text-[#585CE5]'}`}>
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                {/* Calculate rough duration for display */}
                <span className="text-xs font-bold">
                  {Math.round((new Date(meeting.endTime) - new Date(meeting.startTime)) / 60000)} min
                </span>
                <span className={`text-[10px] ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Duration</span>
              </div>
            </div>
          )}
        </div>

        {/* Button */}
        {isLive ? (
          <a
            href={meeting.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full mt-6 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl transition-colors text-center block"
          >
            Join Live Class
          </a>
        ) : isCompleted ? (
          <button disabled className="w-full mt-6 bg-gray-300 text-gray-500 font-semibold py-3 rounded-xl cursor-not-allowed">
            Class Completed
          </button>
        ) : (
          <button disabled className="w-full mt-6 bg-blue-100 text-blue-400 font-semibold py-3 rounded-xl cursor-not-allowed">
            Starts Soon
          </button>
        )}
      </div>
    </div>
  );
};
