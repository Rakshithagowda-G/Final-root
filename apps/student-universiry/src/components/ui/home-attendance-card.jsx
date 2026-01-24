import React from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal } from 'lucide-react';

export const HomeAttendanceCard = ({ attendance }) => {
    const { total = 0, present = 0, absent = 0 } = attendance || {};

    // Check for empty state
    if (!total || total === 0) {
        return (
            <div className="bg-[#0b1437] text-white rounded-[30px] p-8 flex items-center justify-center text-center shadow-2xl w-full h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
                <div className="z-10 flex flex-col items-center gap-3">
                    <div className="bg-white/5 p-4 rounded-2xl backdrop-blur-md">
                        <span className="text-2xl opacity-50">📊</span>
                    </div>
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">
                        Awaiting Data
                    </p>
                </div>
            </div>
        );
    }

    const percentage = total > 0 ? (present / total) * 100 : 0;

    // Gauge calculation (roughly 240 degree arc)
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const arcLength = circumference * (240 / 360);
    const dashOffset = arcLength - (arcLength * percentage) / 100;

    return (
        <div className="bg-[#0b1437] text-white rounded-[30px] p-7 flex flex-col shadow-2xl w-full h-full relative overflow-hidden border border-white/5">
            {/* Header */}
            <div className="flex justify-between items-center mb-6 z-10">
                <h3 className="text-lg font-bold tracking-tight text-slate-100">Attendance Overview</h3>
                <button className="p-2 bg-slate-800/50 rounded-xl hover:bg-slate-700/50 transition-colors">
                    <MoreHorizontal size={20} className="text-blue-500" />
                </button>
            </div>

            <div className="flex items-center justify-between flex-1 z-10">
                {/* Left Stats Column */}
                <div className="flex flex-col gap-4 w-1/3">
                    <div className="bg-[#111c44] p-5 rounded-[22px] border border-white/5 shadow-inner">
                        <p className="text-[12px] font-bold text-slate-500 mb-2 uppercase tracking-tight">Total Classes</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black text-white">{total}</span>
                            <span className="text-[11px] font-bold text-slate-500">Days</span>
                        </div>
                    </div>
                    <div className="bg-[#111c44] p-5 rounded-[22px] border border-white/5 shadow-inner">
                        <p className="text-[12px] font-bold text-slate-500 mb-2 uppercase tracking-tight">Present</p>
                        <span className="text-2xl font-black text-white">{present}</span>
                    </div>
                </div>

                {/* Right Gauge Section */}
                <div className="flex-1 flex items-center justify-center relative scale-110 lg:scale-125">
                    <svg viewBox="0 0 200 200" className="w-48 h-48 -rotate-[210deg]">
                        <defs>
                            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#05cd99" />
                                <stop offset="100%" stopColor="#00f2fe" />
                            </linearGradient>
                        </defs>
                        {/* Track */}
                        <circle
                            cx="100"
                            cy="100"
                            r={radius}
                            fill="transparent"
                            stroke="#1b254b"
                            strokeWidth="16"
                            strokeDasharray={arcLength}
                            strokeLinecap="round"
                        />
                        {/* Progress */}
                        <motion.circle
                            initial={{ strokeDashoffset: arcLength }}
                            animate={{ strokeDashoffset: dashOffset }}
                            transition={{ duration: 2, ease: "easeOut" }}
                            cx="100"
                            cy="100"
                            r={radius}
                            fill="transparent"
                            stroke="url(#gaugeGradient)"
                            strokeWidth="16"
                            strokeDasharray={`${arcLength} ${circumference}`}
                            strokeLinecap="round"
                        />
                    </svg>

                    {/* Centered Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <p className="text-xs font-bold text-slate-500 mb-0.5">Rate</p>
                        <div className="flex items-baseline mb-0.5">
                            <span className="text-4xl font-black text-white">{Math.round(percentage)}</span>
                            <span className="text-sm font-black text-white ml-0.5">%</span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Score</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
