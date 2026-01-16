import React, { useEffect, useState } from "react";
import { Calendar, Clock, Video, User } from "lucide-react";
import ParentService from "../../services/ParentService";

export const UpcomingWebinar = () => {
    const [groupedMeetings, setGroupedMeetings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                const response = await ParentService.getMeetings();
                if (response.success) {
                    setGroupedMeetings(response.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch meetings", error);
            } finally {
                setLoading(false);
            }
        };

        fetchMeetings();
    }, []);

    if (loading) {
        return (
            <div className="w-full h-full min-h-[420px] bg-white dark:bg-[#0A1333] rounded-xl shadow-sm border border-gray-100 dark:border-white/10 p-6 flex flex-col font-poppins items-center justify-center">
                <div className="animate-pulse space-y-4 w-full">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto"></div>
                    <div className="h-32 bg-gray-200 rounded-xl w-full"></div>
                </div>
            </div>
        );
    }

    // Flatten to check if any meetings exist at all
    const hasMeetings = groupedMeetings.some(group => group.meetings && group.meetings.length > 0);

    if (!hasMeetings) {
        return (
            <div className="w-full h-full min-h-[420px] bg-white dark:bg-[#0A1333] rounded-xl shadow-sm border border-gray-100 dark:border-white/10 p-6 flex flex-col font-poppins items-center justify-center text-center">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-4">
                    <Video className="w-8 h-8 text-blue-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">No Webinars Scheduled</h3>
                <p className="text-sm text-gray-500 mt-2">There are no upcoming meetings for your children.</p>
            </div>
        );
    }

    return (
        <div className="w-full h-full min-h-[420px] max-h-[600px] bg-white dark:bg-[#0A1333] rounded-xl shadow-sm border border-gray-100 dark:border-white/10 p-6 flex flex-col font-poppins">
            <h2 className="text-xl font-bold text-[#0F172A] dark:text-white mb-4 flex items-center gap-2">
                <Video className="w-6 h-6 text-blue-600" />
                Upcoming Webinars
            </h2>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
                {groupedMeetings.map((group) => (
                    group.meetings && group.meetings.length > 0 && (
                        <div key={group.studentId} className="space-y-3">
                            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-700">
                                <User className="w-4 h-4 text-gray-400" />
                                <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                                    {group.studentName}
                                </h3>
                            </div>

                            {group.meetings.map(meeting => {
                                const isLive = meeting.status === 'live';
                                const isCompleted = meeting.status === 'completed';
                                const meetingDate = new Date(meeting.startTime);
                                const duration = meeting.durationMinutes || Math.round((new Date(meeting.endTime) - meetingDate) / 60000);

                                return (
                                    <div key={meeting._id} className="bg-gray-50 dark:bg-[#1a2342] rounded-xl p-4 hover:shadow-md transition-all border-l-4 border-blue-500 relative overflow-hidden">
                                        {isLive && (
                                            <div className="absolute top-2 right-2 px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full animate-pulse">
                                                LIVE
                                            </div>
                                        )}

                                        <h4 className="font-bold text-gray-800 dark:text-white mb-1 pr-6">{meeting.title}</h4>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-1">{meeting.description || 'No description'}</p>

                                        <div className="flex flex-wrap gap-3 mb-3">
                                            <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                                                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                                                {meetingDate.toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                                                <Clock className="w-3.5 h-3.5 text-blue-500" />
                                                {meetingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({duration}m)
                                            </div>
                                        </div>

                                        {isLive ? (
                                            <a
                                                href={meeting.meetingLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block w-full text-center py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition"
                                            >
                                                Join Now
                                            </a>
                                        ) : isCompleted ? (
                                            <button disabled className="block w-full py-2 bg-gray-200 text-gray-400 text-sm font-semibold rounded-lg cursor-not-allowed">
                                                Completed
                                            </button>
                                        ) : (
                                            <button disabled className="block w-full py-2 bg-blue-100 text-blue-400 text-sm font-semibold rounded-lg cursor-not-allowed">
                                                Scheduled
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )
                ))}
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 4px;
                }
            `}</style>
        </div>
    );
};
