import React, { useState, useEffect, useRef } from 'react';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import { FileText, Clock, Calendar, CheckCircle, AlertCircle, PlayCircle, Download, Upload, XCircle, Loader2, ChevronRight } from 'lucide-react';
import { getStudentExams, submitExamAnswer } from '../lib/api';

const ExamPage = () => {
    const { darkMode } = useDarkMode();
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [submittingId, setSubmittingId] = useState(null);
    const fileInputRef = useRef(null);
    const [selectedExamId, setSelectedExamId] = useState(null);

    // Modal state for "Start Exam"
    const [activeExam, setActiveExam] = useState(null);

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

            const uploadResponse = await fetch('http://localhost:3002/api/student/upload/exam-submission', {
                method: 'POST',
                body: formData,
                credentials: 'include'
            });

            if (!uploadResponse.ok) throw new Error('Upload failed');
            const uploadData = await uploadResponse.json();

            await submitExamAnswer(selectedExamId, uploadData.data.fileUrl);

            alert('Answer sheet submitted successfully!');
            setActiveExam(null); // Close modal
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

    // --- Helper Logic ---

    const getExamStatus = (exam) => {
        const now = currentTime;
        const start = new Date(exam.startTime);
        const end = new Date(exam.endTime);

        if (exam.submissionStatus === 'Result Published') return 'RESULT_AVAILABLE';
        if (exam.submissionStatus === 'Submitted') return 'COMPLETED';
        if (now >= start && now <= end) return 'LIVE';
        if (now < start) return 'UPCOMING';
        if (now > end && exam.submissionStatus === 'Pending') return 'ABSENT';

        return 'COMPLETED'; // Fallback
    };

    const getStatusBadge = (status) => {
        const styles = {
            'UPCOMING': 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-400',
            'LIVE': 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
            'COMPLETED': 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
            'ABSENT': 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
            'RESULT_AVAILABLE': 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'
        };

        const labels = {
            'UPCOMING': 'UPCOMING',
            'LIVE': 'LIVE NOW',
            'COMPLETED': 'COMPLETED',
            'ABSENT': 'ABSENT',
            'RESULT_AVAILABLE': 'RESULT AVAILABLE'
        };

        return (
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${styles[status] || styles['UPCOMING']}`}>
                {labels[status]}
            </span>
        );
    };

    // --- Renderers ---

    const renderExamCard = (exam) => {
        const status = getExamStatus(exam);
        const isLive = status === 'LIVE';

        // Primary Action Logic
        const renderAction = () => {
            if (status === 'LIVE') {
                return (
                    <button
                        onClick={() => setActiveExam(exam)}
                        className="px-6 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                    >
                        <PlayCircle size={16} /> Start Exam
                    </button>
                );
            }
            if (status === 'RESULT_AVAILABLE') {
                return (
                    <a href={`/results/${exam._id}`} className="px-6 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
                        View Result <ChevronRight size={16} />
                    </a>
                );
            }
            if (status === 'COMPLETED') {
                return (
                    <button disabled className="px-6 py-2 bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 rounded-lg text-sm font-semibold cursor-not-allowed flex items-center gap-2">
                        <CheckCircle size={16} /> Submitted
                    </button>
                );
            }
            if (status === 'ABSENT') {
                return (
                    <button disabled className="px-6 py-2 bg-orange-50 text-orange-300 dark:bg-orange-900/10 dark:text-orange-800 rounded-lg text-sm font-semibold cursor-not-allowed flex items-center gap-2">
                        <XCircle size={16} /> Absent
                    </button>
                );
            }
            return null; // Upcoming has no action
        };

        // Date formatting helpers
        const startDate = new Date(exam.startTime);
        const endDate = new Date(exam.endTime);

        return (
            <div key={exam._id} className={`flex flex-col md:flex-row items-start md:items-center gap-6 p-6 rounded-2xl border transition-all ${isLive
                ? darkMode ? 'bg-slate-900 border-red-500/30 ring-1 ring-red-500/20' : 'bg-white border-red-100 ring-2 ring-red-50'
                : darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'
                }`}>
                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-50 text-slate-500'
                    }`}>
                    <FileText size={28} strokeWidth={1.5} />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 w-full">
                    <h3 className={`text-lg font-bold mb-1 truncate ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {exam.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                        <span className="font-medium">{exam.subjectId?.name || 'General'}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span>{exam.totalMarks} Marks</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span>{exam.teacherId?.name || 'Class Teacher'}</span>
                    </div>
                    <div className="flex items-center gap-6 mt-3 text-sm font-medium text-slate-400">
                        <div className="flex items-center gap-2">
                            <Calendar size={14} />
                            {startDate.toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock size={14} />
                            {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                </div>

                {/* Status & Action */}
                <div className="flex flex-row md:flex-col justify-between md:justify-center items-center md:items-end gap-4 shrink-0 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                    {getStatusBadge(status)}
                    {renderAction()}
                </div>
            </div>
        );
    };

    const categorizedExams = {
        upcoming: exams.filter(e => getExamStatus(e) === 'UPCOMING'),
        ongoing: exams.filter(e => getExamStatus(e) === 'LIVE'),
        completed: exams.filter(e => ['COMPLETED', 'RESULT_AVAILABLE', 'ABSENT'].includes(getExamStatus(e)))
    };

    return (
        <PageWithSidebar>
            <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-slate-950 text-white' : 'bg-gray-50 text-slate-900'}`}>
                <div className={`${darkMode ? 'bg-slate-900 border-b border-slate-800' : 'bg-white border-b border-gray-100'} px-6 py-4`}>
                    <DashboardNavbar />
                </div>

                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto space-y-8">
                        {/* Header */}
                        <div className="flex justify-between items-end">
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight">Examinations</h1>
                                <p className={`mt-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                    View your upcoming, ongoing, and completed exams
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center py-20">
                                <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                            </div>
                        ) : (
                            <>
                                {/* Ongoing Section */}
                                {categorizedExams.ongoing.length > 0 && (
                                    <section className="space-y-4">
                                        <div className="flex items-center gap-2 text-red-500 font-bold uppercase tracking-wider text-xs">
                                            <span className="relative flex h-2 w-2">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                            </span>
                                            Happening Now
                                        </div>
                                        <div className="space-y-4">
                                            {categorizedExams.ongoing.map(renderExamCard)}
                                        </div>
                                    </section>
                                )}

                                {/* Upcoming Section */}
                                <section className="space-y-4">
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Upcoming Exams</h2>
                                    {categorizedExams.upcoming.length > 0 ? (
                                        <div className="space-y-4">
                                            {categorizedExams.upcoming.map(renderExamCard)}
                                        </div>
                                    ) : (
                                        <div className={`p-8 rounded-2xl border border-dashed text-center ${darkMode ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
                                            No upcoming exams scheduled.
                                        </div>
                                    )}
                                </section>

                                {/* Completed Section */}
                                <section className="space-y-4">
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Past Exams</h2>
                                    {categorizedExams.completed.length > 0 ? (
                                        <div className="space-y-4">
                                            {categorizedExams.completed.map(renderExamCard)}
                                        </div>
                                    ) : (
                                        <div className={`p-8 rounded-2xl border border-dashed text-center ${darkMode ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'}`}>
                                            No past exams found.
                                        </div>
                                    )}
                                </section>
                            </>
                        )}
                    </div>
                </div>

                {/* Simple Exam Action Modal */}
                {activeExam && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className={`w-full max-w-md rounded-2xl shadow-2xl p-6 ${darkMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}`}>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold">Start Examination</h3>
                                <button onClick={() => setActiveExam(null)} className="text-slate-400 hover:text-slate-500">
                                    <XCircle size={24} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className={`p-4 rounded-xl border ${darkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                                    <p className="text-sm text-slate-500 mb-1">Subject</p>
                                    <p className="font-bold">{activeExam.title}</p>
                                </div>

                                <div className="space-y-2 pt-4">
                                    <a
                                        href={activeExam.questionPaperUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-3 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                                    >
                                        <Download size={18} /> Download Question Paper
                                    </a>

                                    <div className="relative">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept=".pdf"
                                            onChange={handleFileChange}
                                        />
                                        <button
                                            onClick={() => triggerUpload(activeExam._id)}
                                            disabled={submittingId === activeExam._id}
                                            className="w-full py-3 border border-slate-200 dark:border-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            {submittingId === activeExam._id ? <Loader2 className="animate-spin" /> : <Upload size={18} />}
                                            Upload Answer Sheet
                                        </button>
                                    </div>
                                </div>
                                <p className="text-xs text-center text-slate-400 mt-4">
                                    Please upload your answer sheet as a PDF file before the deadline.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </PageWithSidebar>
    );
};

export default ExamPage;
