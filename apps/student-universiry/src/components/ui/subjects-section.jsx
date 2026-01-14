import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { useDarkMode } from '@/contexts/DarkModeContext';
import { getStudentSubjects } from '@/lib/api';
import { Link } from 'react-router-dom';

export const SubjectsSection = ({ studentId }) => {
    const { darkMode } = useDarkMode();
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                setLoading(true);
                const response = await getStudentSubjects(studentId);
                if (response.success) {
                    setSubjects(response.data);
                }
                setError(null);
            } catch (err) {
                console.error("Error fetching subjects:", err);
                setError("Failed to load subjects");
            } finally {
                setLoading(false);
            }
        };

        if (studentId) {
            fetchSubjects();
        }
    }, [studentId]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20">
                <Loader2 className="w-12 h-12 animate-spin text-[#1D8CF8] mb-4" />
                <p className={`font-medium ${darkMode ? 'text-gray-400' : 'text-slate-500'}`}>Loading subjects...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`flex flex-col items-center justify-center p-12 rounded-[40px] shadow-sm ${darkMode ? 'bg-[#111c44]' : 'bg-white'}`}>
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <p className={`font-medium ${darkMode ? 'text-gray-300' : 'text-slate-600'}`}>{error}</p>
            </div>
        );
    }

    return (
        <section className="w-full h-full flex flex-col gap-6">
            <div className="px-2">
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                    My Subjects
                </h2>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-slate-500'} mt-1`}>
                    Access your enrolled curriculum and materials
                </p>
            </div>

            {subjects.length === 0 ? (
                <div className={`flex flex-col items-center justify-center p-20 rounded-[32px] border border-dashed ${darkMode ? 'bg-[#111c44] border-gray-700' : 'bg-white border-slate-300'}`}>
                    <AlertCircle className="w-12 h-12 text-slate-300 mb-4" />
                    <p className={`font-medium text-lg ${darkMode ? 'text-gray-300' : 'text-slate-500'}`}>No subjects available</p>
                    <p className={`text-sm mt-1 ${darkMode ? 'text-gray-500' : 'text-slate-400'}`}>Check back later for new content</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {subjects.map((subject) => (
                        <article
                            key={subject._id}
                            className={`rounded-[32px] overflow-hidden flex flex-col transition-all duration-300 border hover:scale-[1.02] hover:shadow-xl ${darkMode
                                ? 'bg-[#111c44] border-gray-800 shadow-[0_15px_30px_rgba(0,0,0,0.3)]'
                                : 'bg-white border-slate-100 shadow-[0_15px_30px_rgba(15,23,42,0.08)]'
                                }`}
                        >
                            {/* Visual Header - Modern Gradient Placeholder */}
                            <div className={`h-32 w-full relative overflow-hidden bg-gradient-to-br transition-opacity group-hover:opacity-90 ${darkMode ? 'from-blue-900 to-[#111c44]' : 'from-blue-500 to-indigo-600'
                                }`}>
                                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                                    <span className="text-8xl font-black text-white">{subject.name.charAt(0)}</span>
                                </div>
                                <div className="absolute bottom-4 left-5">
                                    <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-widest border border-white/20">
                                        Core Subject
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-1 flex-col gap-2 px-5 py-4">
                                <p className={`text-[10px] uppercase tracking-wider font-bold ${darkMode ? 'text-blue-400' : 'text-slate-500'}`}>
                                    LMS Curriculum
                                </p>
                                <h3 className={`text-base font-semibold leading-snug line-clamp-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                    {subject.name}
                                </h3>
                                <div className="mt-auto pt-2">
                                    <Link
                                        to="#"
                                        className="inline-flex w-full justify-center rounded-full bg-[#1D8CF8] text-white text-sm font-semibold py-2 shadow-[0_10px_20px_rgba(29,140,248,0.25)] hover:bg-[#1A7FE6] transition-colors"
                                    >
                                        Open
                                    </Link>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
};
