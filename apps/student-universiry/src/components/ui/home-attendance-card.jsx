import React from 'react';
import { motion } from 'framer-motion';

export const HomeAttendanceCard = ({ attendance }) => {
    const { total = 0, present = 0, absent = 0 } = attendance || {};

    // Check for empty state
    if (!total || total === 0) {
        return (
            <div className="bg-[#111c44] text-white rounded-[20px] p-6 flex items-center justify-center text-center shadow-lg w-full h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                <div className="z-10 flex flex-col items-center gap-2">
                    <div className="bg-white/10 p-3 rounded-full">
                        {/* Simple Icon placeholder using text or lucide if available, 
                            but imports are limited to react/framer-motion currently. 
                            I'll use a simple text or unicode. */}
                        <span className="text-xl">📅</span>
                    </div>
                    <p className="text-sm font-medium text-gray-300">
                        Attendance will be available once classes begin
                    </p>
                </div>
            </div>
        );
    }

    const percentage = total > 0 ? (present / total) * 100 : 0;

    // Circular Progress SVG params
    const radius = 36; // Slightly larger
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <div className="bg-[#111c44] text-white rounded-[20px] p-6 flex items-center justify-between shadow-lg w-full h-full relative overflow-hidden">
            {/* Background elements if needed for 'premium' look */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>

            <div className="flex flex-col justify-between h-full gap-4 z-10">
                <div>
                    <h4 className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Total Attendance</h4>
                    <div className="flex items-baseline gap-1">
                        <p className="text-2xl font-bold text-white">{present}</p>
                        <span className="text-sm text-gray-400">/ {total} Days</span>
                    </div>
                </div>

                <div className="flex gap-4">
                    <div className="bg-white/5 p-3 rounded-xl backdrop-blur-sm">
                        <p className="text-xs text-gray-400 mb-1">Present</p>
                        <p className="text-lg font-bold text-green-400">{present}</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl backdrop-blur-sm">
                        <p className="text-xs text-gray-400 mb-1">Absent</p>
                        <p className="text-lg font-bold text-red-400">{absent}</p>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-center relative z-10 pl-4">
                {/* Circular Progress */}
                <div className="relative w-28 h-28">
                    <svg className="w-full h-full transform -rotate-90">
                        {/* Track */}
                        <circle
                            cx="56"
                            cy="56"
                            r={radius}
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-gray-700"
                        />
                        {/* Progress */}
                        <motion.circle
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: strokeDashoffset }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            cx="56"
                            cy="56"
                            r={radius}
                            stroke="#00C1D4"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={circumference}
                            strokeLinecap="round"
                            className="text-cyan-400 shadow-[0_0_10px_rgba(0,193,212,0.5)]"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-bold text-white">{Math.round(percentage)}%</span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wide">Score</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
