import React, { useState, useEffect, useRef } from 'react';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import { ClipboardList, Clock, Download, Upload, Loader2, AlertCircle, CheckCircle, FileText, Calendar, Timer } from 'lucide-react';
import { getStudentExams, submitExamAnswer } from '../lib/api';

const ExamPage = () => {
    const { darkMode } = useDarkMode();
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
    }, []);

    const fetchExams = async () => {
        try {
            setLoading(true);
            const data = await getStudentExams();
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

            const uploadResponse = await fetch('http://localhost:3002/api/upload/exam-submission', {
                method: 'POST',
                body: formData,
                credentials: 'include'
            });

            if (!uploadResponse.ok) throw new Error('Upload failed');
            const uploadData = await uploadResponse.json();

            await submitExamAnswer(selectedExamId, uploadData.data.fileUrl);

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
            <div className={`flex flex-col h-full ${darkMode ? 'bg-slate-950' : 'bg-gray-50/50'}`}>
                {/* Navbar */}
                <div className={`${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'} border-b px-6 py-4`}>
                    <DashboardNavbar />
                </div>

                <div className="flex-1 overflow-y-auto">
                    <div className="max-w-[1600px] mx-auto p-6 lg:p-10 space-y-10">
                        {/* Header Section */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h1 className={`text-4xl font-bold tracking-tight mb-2 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                    Examination Center
                                </h1>
                                <p className={`text-base font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                    Access your question papers, respect deadlines, and track your results.
                                </p>
                            </div>

                            {/* Summary Stats (Optional Polish) */}
                            <div className={`hidden md:flex items-center gap-6 px-6 py-3 rounded-2xl border ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
                                <div className="text-center">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Scheduled</p>
                                    <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{exams.length}</p>
                                </div>
                                <div className={`w-px h-8 ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
                                <div className="text-center">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed</p>
                                    <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{exams.filter(e => e.submissionStatus === 'Submitted' || e.submissionStatus === 'Result Published').length}</p>
                                </div>
                            </div>
                        </div>

                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            accept=".pdf"
                            onChange={handleFileChange}
                        />

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-32 rounded-3xl border border-dashed border-slate-200">
                                <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mb-4" />
                                <p className="text-slate-400 font-medium">Syncing examination schedule...</p>
                            </div>
                        ) : exams.length === 0 ? (
                            <div className={`flex flex-col items-center justify-center py-32 rounded-3xl border-2 border-dashed ${darkMode ? 'border-slate-800 bg-slate-900/50' : 'border-slate-200 bg-white'}`}>
                                <ClipboardList className={`w-20 h-20 mb-6 ${darkMode ? 'text-slate-700' : 'text-slate-200'}`} />
                                <h3 className={`text-xl font-bold mb-2 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>No Exams Scheduled</h3>
                                <p className="text-slate-500">You're all caught up! Check back later for new schedules.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8">
                                {exams.map((exam) => {
                                    const isLive = currentTime >= new Date(exam.startTime) && currentTime <= new Date(exam.endTime);
                                    const isUpcoming = currentTime < new Date(exam.startTime);
                                    const isEnded = currentTime > new Date(exam.endTime);
                                    const canDownload = exam.canDownload; // Use backend flag

                                    return (
                                        <div
                                            key={exam._id}
                                            className={`group relative overflow-hidden rounded-[2.5rem] p-8 border hover:shadow-2xl transition-all duration-500 ${darkMode
                                                ? 'bg-slate-900 border-slate-800 hover:border-indigo-500/30'
                                                : 'bg-white border-slate-100 hover:border-indigo-100 shadow-sm'
                                                }`}
                                        >
                                            {/* decorative blob */}
                                            <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-50 -mr-32 -mt-32 transition-opacity duration-500 ${isLive ? 'bg-green-400/20' : isUpcoming ? 'bg-blue-400/10' : 'bg-slate-400/5'
                                                } pointer-events-none`}></div>

                                            {/* Header Row */}
                                            <div className="relative flex justify-between items-start mb-8">
                                                <div className="flex items-center gap-5">
                                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner ${darkMode ? 'bg-slate-800 text-indigo-400' : 'bg-indigo-50 text-indigo-600'
                                                        }`}>
                                                        <FileText size={32} />
                                                    </div>
                                                    <div>
                                                        <h3 className={`text-2xl font-bold mb-1 line-clamp-1 ${darkMode ? 'text-white' : 'text-slate-900'}`}>{exam.title}</h3>
                                                        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                                                            <span>{exam.subjectId?.name}</span>
                                                            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                            <span>{exam.totalMarks} Marks</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm flex items-center gap-2 ${exam.submissionStatus === 'Submitted' || exam.submissionStatus === 'Result Published' ? 'bg-emerald-100 text-emerald-700' :
                                                    isLive ? 'bg-red-50 text-red-600 animate-pulse' :
                                                        'bg-slate-100 text-slate-600'
                                                    }`}>
                                                    {isLive && <span className="w-2 h-2 rounded-full bg-red-500"></span>}
                                                    {exam.submissionStatus === 'Pending' && isLive ? 'LIVE NOW' : exam.submissionStatus}
                                                </div>
                                            </div>

                                            {/* Meta Details */}
                                            <div className={`grid grid-cols-2 gap-4 mb-8 p-4 rounded-3xl border ${darkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50/80 border-slate-100'
                                                }`}>
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                        <Calendar size={12} /> Starts
                                                    </div>
                                                    <p className={`text-sm font-semibold ${darkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                                                        {new Date(exam.startTime).toLocaleDateString()} <span className="text-slate-400">at</span> {new Date(exam.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                        <Clock size={12} /> Ends
                                                    </div>
                                                    <p className={`text-sm font-semibold ${darkMode ? 'text-slate-200' : 'text-slate-900'}`}>
                                                        {new Date(exam.endTime).toLocaleDateString()} <span className="text-slate-400">at</span> {new Date(exam.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Ongoing Exam Timers */}
                                            {isLive && exam.submissionStatus === 'Pending' && (
                                                <div className="flex gap-4 mb-8">
                                                    <div className="flex-1 p-3 bg-red-50 border border-red-100 rounded-2xl flex items-center justify-between group-hover:scale-[1.02] transition-transform">
                                                        <div>
                                                            <p className="text-[10px] font-bold text-red-500 uppercase tracking-wider mb-0.5">Time Left</p>
                                                            <p className="text-lg font-black text-red-600 tabular-nums">{formatTimeRemaining(exam.endTime)}</p>
                                                        </div>
                                                        <Timer size={20} className="text-red-400" />
                                                    </div>

                                                    {canDownload && (
                                                        <div className="flex-1 p-3 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-between group-hover:scale-[1.02] transition-transform">
                                                            <div>
                                                                <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-0.5">Download Ends</p>
                                                                <p className="text-lg font-black text-amber-700 tabular-nums">{formatDownloadTimer(exam.downloadDeadline)}</p>
                                                            </div>
                                                            <Download size={20} className="text-amber-500" />
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Action Bar */}
                                            <div className="flex flex-col sm:flex-row gap-4 relative z-10">
                                                {/* Download Button */}
                                                {canDownload ? (
                                                    <a
                                                        href={exam.questionPaperUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex-1 py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 hover:-translate-y-1"
                                                    >
                                                        <Download size={18} />
                                                        Question Paper
                                                    </a>
                                                ) : (
                                                    <button disabled className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 cursor-not-allowed opacity-70 ${darkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
                                                        }`}>
                                                        <Download size={18} />
                                                        {isUpcoming ? 'Opens Shortly' : 'Closed'}
                                                    </button>
                                                )}

                                                {/* Upload Button */}
                                                {exam.canUpload && exam.submissionStatus === 'Pending' ? (
                                                    <button
                                                        onClick={() => triggerUpload(exam._id)}
                                                        disabled={submittingId === exam._id}
                                                        className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 hover:-translate-y-1"
                                                    >
                                                        {submittingId === exam._id ? <Loader2 className="animate-spin" /> : <Upload size={18} />}
                                                        Upload Answer
                                                    </button>
                                                ) : exam.submissionStatus === 'Submitted' || exam.submissionStatus === 'Result Published' ? (
                                                    <div className="flex-1 py-4 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-2xl font-bold flex items-center justify-center gap-2">
                                                        <CheckCircle size={20} />
                                                        Submitted
                                                    </div>
                                                ) : (
                                                    <button disabled className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 cursor-not-allowed opacity-70 ${darkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
                                                        }`}>
                                                        <AlertCircle size={18} />
                                                        {isUpcoming ? 'Wait for Start' : 'Submission Closed'}
                                                    </button>
                                                )}
                                            </div>

                                            {/* Results Section */}
                                            {exam.submissionStatus === 'Result Published' && (
                                                <div className={`mt-6 p-5 rounded-2xl border-2 flex items-center justify-between ${darkMode ? 'bg-green-500/10 border-green-500/30' : 'bg-emerald-50 border-emerald-100'
                                                    }`}>
                                                    <div>
                                                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">Total Score</p>
                                                        <p className="text-2xl font-black text-emerald-700">{exam.submission?.marksObtained} <span className="text-sm font-bold text-emerald-400">/ {exam.totalMarks}</span></p>
                                                    </div>
                                                    {exam.submission?.remarks && (
                                                        <div className="text-right max-w-[60%]">
                                                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 mb-1">Teacher's Remark</p>
                                                            <p className="text-sm font-medium text-emerald-800 italic">"{exam.submission.remarks}"</p>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PageWithSidebar>
    );
};

export default ExamPage;
