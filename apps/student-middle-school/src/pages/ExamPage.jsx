import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import { ClipboardList, Clock, Download, Upload, Loader2, AlertCircle, CheckCircle, FileText } from 'lucide-react';
import { getStudentExams, submitExamAnswer } from '../lib/api';

const ExamPage = () => {
    const { darkMode } = useDarkMode();
    const [searchParams] = useSearchParams();
    const studentId = searchParams.get('studentId') || 'STU002';

    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submittingId, setSubmittingId] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const fileInputRef = useRef(null);
    const [selectedExamId, setSelectedExamId] = useState(null);

    useEffect(() => {
        fetchExams();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, [studentId]);

    const fetchExams = async () => {
        try {
            setLoading(true);
            const data = await getStudentExams(studentId);
            setExams(data.data);
        } catch (err) {
            console.error("Error fetching exams:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = async (event) => {
        const file = event.target.files[0];
        if (!file || !selectedExamId) return;

        try {
            setSubmittingId(selectedExamId);

            const formData = new FormData();
            formData.append('file', file);
            formData.append('uploadType', 'exam_submission');

            // Use student scoped upload to ensure middleware attaches session
            const uploadResponse = await fetch('http://localhost:3002/api/student/upload/exam-submission', {
                method: 'POST',
                body: formData,
                credentials: 'include'
            });

            if (!uploadResponse.ok) throw new Error('Upload failed');
            const uploadData = await uploadResponse.json();

            await submitExamAnswer(selectedExamId, uploadData.data.fileUrl, studentId);

            alert('Answer sheet submitted successfully!');
            fetchExams();
        } catch (err) {
            alert(err.message || 'Submission failed');
        } finally {
            setSubmittingId(null);
            setSelectedExamId(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const triggerUpload = (examId) => {
        setSelectedExamId(examId);
        fileInputRef.current.click();
    };

    const formatTimeRemaining = (endTime) => {
        const total = Date.parse(endTime) - Date.parse(currentTime);
        if (total <= 0) return "Time Ended";
        const minutes = Math.floor((total / 1000 / 60) % 60);
        const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
        return `${hours}h ${minutes}m remaining`;
    };

    const formatDownloadTimer = (deadline) => {
        const total = Date.parse(deadline) - Date.parse(currentTime);
        if (total <= 0) return "Expired";
        const seconds = Math.floor((total / 1000) % 60);
        const minutes = Math.floor((total / 1000 / 60) % 60);
        return `${minutes}m ${seconds}s`;
    };

    return (
        <PageWithSidebar>
            <div className="flex flex-1 min-w-0 h-full p-4 md:p-6 lg:p-8">
                <div className={`w-full h-full rounded-2xl shadow-xl flex flex-col overflow-hidden ${darkMode ? 'bg-[#0F172A]' : 'bg-slate-50'}`}>
                    <DashboardNavbar />

                    <div className="flex-1 overflow-y-auto p-6 md:p-10">
                        <header className="mb-10 text-center">
                            <h1 className={`text-4xl font-black mb-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>Exam Center</h1>
                            <p className={`text-lg ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Manage your future, one exam at a time.</p>
                            <div className="h-1.5 w-24 bg-blue-600 mx-auto mt-4 rounded-full"></div>
                        </header>

                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept=".pdf"
                            onChange={handleFileChange}
                        />

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                                <p className="text-slate-400">Loading your exams...</p>
                            </div>
                        ) : exams.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-[2rem] border-4 border-dotted border-slate-700">
                                <ClipboardList className="w-20 h-20 text-slate-700 mb-6" />
                                <p className="text-2xl font-bold text-slate-500">No scheduled exams found.</p>
                                <p className="text-slate-600 mt-2">Check back later or contact your instructor.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-7xl mx-auto">
                                {exams.map((exam) => (
                                    <div key={exam._id} className={`relative overflow-hidden group rounded-[2.5rem] border-b-8 transition-all duration-500 ${darkMode ? 'bg-[#1E293B] border-slate-700 hover:border-blue-500/50' : 'bg-white border-slate-200 shadow-xl hover:shadow-2xl'
                                        }`}>
                                        {/* Status Badge */}
                                        <div className="absolute top-8 right-8">
                                            <div className={`px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${exam.submissionStatus === 'Submitted' ? 'bg-green-500 text-white' :
                                                exam.submissionStatus === 'Absent' ? 'bg-red-500 text-white' :
                                                    'bg-blue-600 text-white'
                                                }`}>
                                                {exam.submissionStatus}
                                            </div>
                                        </div>

                                        <div className="p-10">
                                            <div className="flex items-center gap-6 mb-8">
                                                <div className={`p-5 rounded-[1.5rem] ${darkMode ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-600 text-white'} shadow-lg shadow-blue-600/20`}>
                                                    <FileText size={36} />
                                                </div>
                                                <div>
                                                    <h3 className={`text-2xl font-black mb-1 leading-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>{exam.title}</h3>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xs font-bold px-2 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300 uppercase">{exam.subjectId?.name}</span>
                                                        <span className="text-xs font-bold text-blue-500">{exam.totalMarks} Marks</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className={`flex flex-col gap-4 p-6 rounded-[2rem] mb-10 ${darkMode ? 'bg-slate-800/50' : 'bg-slate-50 border border-slate-200/50'}`}>
                                                <div className="flex justify-between items-center border-b border-slate-700/10 pb-4">
                                                    <span className="text-xs font-bold text-slate-500 uppercase">Starts</span>
                                                    <span className={`font-bold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                                        {new Date(exam.startTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-xs font-bold text-slate-500 uppercase">Ends</span>
                                                    <span className={`font-bold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                                        {new Date(exam.endTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Animated Timers */}
                                            {currentTime >= new Date(exam.startTime) && currentTime <= new Date(exam.endTime) && (
                                                <div className="mb-10 space-y-4">
                                                    <div className="flex items-center justify-center p-6 bg-gradient-to-r from-blue-500/10 via-blue-500/5 to-blue-500/10 border-y-2 border-blue-500/20">
                                                        <div className="flex items-center gap-4 text-blue-500">
                                                            <Clock size={24} className="animate-pulse" />
                                                            <div className="text-center">
                                                                <p className="text-xs font-bold uppercase opacity-60">Submission Deadline</p>
                                                                <span className="text-3xl font-black tracking-tighter">{formatTimeRemaining(exam.endTime)}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {exam.canDownload && (
                                                        <div className="flex items-center justify-center p-6 bg-gradient-to-r from-orange-500/10 via-orange-500/5 to-orange-500/10 border-y-2 border-orange-500/20 animate-pulse">
                                                            <div className="flex items-center gap-4 text-orange-500">
                                                                <Download size={24} />
                                                                <div className="text-center">
                                                                    <p className="text-xs font-bold uppercase opacity-60">Download Closes In</p>
                                                                    <span className="text-3xl font-black tracking-tighter">{formatDownloadTimer(exam.downloadDeadline)}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Actions */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                {exam.canDownload ? (
                                                    <a
                                                        href={exam.questionPaperUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="py-5 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest transition-all hover:scale-105 flex items-center justify-center gap-2"
                                                    >
                                                        <Download size={18} />
                                                        Get Paper
                                                    </a>
                                                ) : (
                                                    <button disabled className="py-5 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-[1.5rem] font-black text-sm uppercase flex items-center justify-center gap-2">
                                                        Paper Locked
                                                    </button>
                                                )}

                                                {exam.canUpload ? (
                                                    <button
                                                        onClick={() => triggerUpload(exam._id)}
                                                        disabled={submittingId === exam._id}
                                                        className="py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest transition-all hover:scale-105 flex items-center justify-center gap-2 shadow-xl shadow-blue-600/30"
                                                    >
                                                        {submittingId === exam._id ? <Loader2 className="animate-spin" /> : <Upload size={18} />}
                                                        Submit Hub
                                                    </button>
                                                ) : exam.submissionStatus === 'Submitted' ? (
                                                    <div className="py-5 bg-emerald-500/10 text-emerald-500 border-2 border-emerald-500/20 rounded-[1.5rem] font-black text-sm uppercase flex items-center justify-center gap-2">
                                                        <CheckCircle size={18} />
                                                        Complete
                                                    </div>
                                                ) : (
                                                    <button disabled className="py-5 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-[1.5rem] font-black text-sm uppercase flex items-center justify-center gap-2">
                                                        Unavailable
                                                    </button>
                                                )}
                                            </div>

                                            {/* Result */}
                                            {exam.submissionStatus === 'Result Published' && (
                                                <div className={`mt-10 p-8 rounded-[2rem] border-4 border-emerald-500/30 bg-emerald-500/5 relative overflow-hidden`}>
                                                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
                                                    <div className="flex justify-between items-end relative z-10">
                                                        <div>
                                                            <p className="text-xs font-black text-emerald-600/60 uppercase tracking-widest mb-1">Score Card</p>
                                                            <p className="text-3xl font-black text-emerald-600">{exam.submission?.marksObtained} Marks</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xs font-bold text-slate-400">Total Possibility</p>
                                                            <p className="text-lg font-bold text-slate-600">{exam.totalMarks}</p>
                                                        </div>
                                                    </div>
                                                    {exam.submission?.remarks && (
                                                        <div className="mt-6 pt-6 border-t border-emerald-500/10 italic text-sm text-slate-500">
                                                            "{exam.submission.remarks}"
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PageWithSidebar>
    );
};

export default ExamPage;
