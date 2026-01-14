"use client";

import React from "react";
import { Link } from "react-router-dom";
import { Calendar, Bell, AlertCircle } from "lucide-react";

export const AnnouncementsSection = ({ announcements }) => {
  const teacherAnnouncements = announcements?.teacherAnnouncements || [];
  const adminAnnouncements = announcements?.adminAnnouncements || [];

  const truncate = (str, n) => {
    return (str?.length > n) ? str.substr(0, n - 1) + '...' : str;
  };

  const AnnouncementList = ({ items, source }) => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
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
        <div className="flex items-center gap-2 py-3 px-4 rounded-xl border border-dashed border-gray-200 text-gray-400">
          <AlertCircle className="w-3 h-3" />
          <p className="text-[10px]">No announcements</p>
        </div>
      ) : (
        items.map((announcement, index) => (
          <Link
            key={announcement._id || index}
            to={`/announcements?tab=${source?.toLowerCase()}`}
            className="group relative w-full rounded-xl bg-white border border-gray-100 p-3 pl-4 shadow-sm hover:shadow-md transition-all overflow-hidden flex-shrink-0"
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${announcement.isPinned ? 'bg-yellow-500' : (source === 'TEACHER' ? 'bg-indigo-500' : 'bg-blue-500')}`} />
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <h4 className="text-[11px] font-bold text-gray-900 leading-tight truncate group-hover:text-blue-600 transition-colors">
                    {announcement.title}
                  </h4>
                  {announcement.isPinned && <span className="text-yellow-500 text-[10px] flex-shrink-0">📌</span>}
                </div>
                {/* Type Badge */}
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-tighter flex-shrink-0 ${announcement.type === 'Important' ? 'bg-red-100 text-red-600' :
                    announcement.type === 'Academic' ? 'bg-blue-100 text-blue-600' :
                      'bg-gray-100 text-gray-500'
                  }`}>
                  {announcement.type}
                </span>
              </div>

              <p className="text-[10px] line-clamp-2 text-gray-600 leading-relaxed">
                {truncate(announcement.message, 60)}
              </p>

              <div className="flex items-center justify-between mt-1 text-[9px] text-gray-500">
                <div className="flex items-center gap-1.5">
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
    <div className="w-full h-full rounded-[24px] bg-white p-6 flex flex-col shadow-xl border border-gray-50">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-50 rounded-lg">
          <Bell className="w-5 h-5 text-blue-500" />
        </div>
        <h2 className="text-lg font-bold text-gray-900">Announcements</h2>
      </div>

      <div className="flex flex-col gap-6 overflow-y-auto pr-1 flex-1 scrollbar-hide">
        <AnnouncementList items={teacherAnnouncements} source="TEACHER" />
        <div className="w-full h-px bg-gray-100" />
        <AnnouncementList items={adminAnnouncements} source="ADMIN" />
      </div>
    </div>
  );
};

