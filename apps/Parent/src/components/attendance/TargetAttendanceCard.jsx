import React from 'react';
import { Target } from 'lucide-react';

const TargetAttendanceCard = ({ data }) => {
    const { target = 90, current = 0, progress = 0 } = data?.attendanceGoal || {};

    return (
        <div className="bg-card rounded-card shadow-card p-6 h-full relative overflow-hidden soft-fade" style={{ boxShadow: "0 6px 20px rgba(15,23,42,0.06)" }}>
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-poppins font-semibold text-text-primary">
                    Attendance Goal
                </h3>
            </div>

            <div className="space-y-6">
                {/* Stats Row */}
                <div className="flex justify-between items-end">
                    <div>
                        <p className="text-sm text-text-muted mb-1 font-medium">Target</p>
                        <p className="text-2xl font-bold text-text-primary">{target}%</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-text-muted mb-1 font-medium">Current</p>
                        <p className={`text-2xl font-bold ${current >= target ? 'text-green-600' : 'text-amber-600'}`}>
                            {current}%
                        </p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium text-text-muted">
                        <span>Progress to Goal</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ease-out ${current >= target ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'
                                }`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Message */}
                <div className={`text-sm p-3 rounded-lg border ${current >= target
                        ? 'bg-green-50 border-green-100 text-green-700 dark:bg-green-900/10 dark:border-green-800'
                        : 'bg-blue-50 border-blue-100 text-blue-700 dark:bg-blue-900/10 dark:border-blue-800'
                    }`}>
                    {current >= target
                        ? "Great job! You're meeting the attendance goal."
                        : `Keep it up! You're ${target - current}% away from the target.`}
                </div>
            </div>
        </div>
    );
};

export default TargetAttendanceCard;
