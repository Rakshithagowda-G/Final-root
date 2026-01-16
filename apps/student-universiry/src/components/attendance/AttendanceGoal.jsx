import { Target, Trophy } from 'lucide-react';

export default function AttendanceGoal({ currentAttendance = 0 }) {
    const targetAttendance = 90;
    // Progress bar must show ACTUAL attendance, not relative to target
    const progress = Math.min(Math.round(currentAttendance), 100);
    const isGoalMet = currentAttendance >= targetAttendance;
    const diff = Math.max(0, targetAttendance - currentAttendance);

    return (
        <div className="bg-card dark:!bg-[#141E5A] rounded-card shadow-card p-6 h-full transition-all duration-200 hover:shadow-card-hover" style={{ boxShadow: "0 6px 20px rgba(15,23,42,0.06)" }}>
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-[20px] font-poppins font-semibold text-text-primary dark:text-white">
                    Attendance Goal
                </h3>
                <div className={`p-2 rounded-full ${isGoalMet ? 'bg-yellow-100' : 'bg-blue-100'}`}>
                    {isGoalMet ? (
                        <Trophy className="w-5 h-5 text-yellow-600" />
                    ) : (
                        <Target className="w-5 h-5 text-blue-600" />
                    )}
                </div>
            </div>

            <div className="space-y-6">
                {/* Stats Row */}
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-poppins text-text-muted dark:text-slate-400">Target Attendance</p>
                        <p className="text-2xl font-bold font-poppins text-text-primary dark:text-white">{targetAttendance}%</p>
                    </div>
                    <div className="space-y-1 text-right">
                        <p className="text-sm font-poppins text-text-muted dark:text-slate-400">Current Attendance</p>
                        <p className={`text-2xl font-bold font-poppins ${isGoalMet ? 'text-green-600' : 'text-orange-500'}`}>
                            {Math.round(currentAttendance)}%
                        </p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-poppins text-text-muted dark:text-slate-400">
                        <span>Attendance Level</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ease-out ${isGoalMet ? 'bg-green-500' : 'bg-blue-500'}`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Motivational Message */}
                <div className={`p-4 rounded-xl border ${isGoalMet
                    ? 'bg-green-50 border-green-100 dark:bg-green-900/10 dark:border-green-900/30'
                    : 'bg-blue-50 border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/30'
                    }`}>
                    <p className={`text-sm font-poppins font-medium text-center ${isGoalMet ? 'text-green-700 dark:text-green-400' : 'text-blue-700 dark:text-blue-400'}`}>
                        {isGoalMet
                            ? "Excellent! You've met your attendance goal 🎉"
                            : `Keep it up! You're ${Math.round(diff)}% away from the target.`
                        }
                    </p>
                </div>
            </div>
        </div>
    );
}
