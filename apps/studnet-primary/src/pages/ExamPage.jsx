import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { useDarkMode } from '../contexts/DarkModeContext';
import { ClipboardList, Clock, Download, Upload, Loader2, Star, CheckCircle, FileText } from 'lucide-react';
import { getStudentExams, submitExamAnswer } from '../lib/api';

const ExamPage = () => {
    const { darkMode } = useDarkMode();
    const [searchParams] = useSearchParams();
    const studentId = searchParams.get('studentId') || 'STU003';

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

            const uploadResponse = await fetch('http://localhost:3002/api/upload/exam-submission', {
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
        if (total <= 0) return "Time's Up!";
        const minutes = Math.floor((total / 1000 / 60) % 60);
        const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
        return `${hours > 0 ? hours + 'h ' : ''}${minutes}m left!`;
    };

    const formatDownloadTimer = (deadline) => {
        const total = Date.parse(deadline) - Date.parse(currentTime);
        if (total <= 0) return "Expired!";
        const seconds = Math.floor((total / 1000) % 60);
        const minutes = Math.floor((total / 1000 / 60) % 60);
        return `${minutes}m ${seconds}s`;
    };

    return (
        <PageWithSidebar>
            <div className="flex flex-1 min-w-0 h-full p-4 md:p-6 lg:p-8">
                <div className={`w-full h-full rounded-3xl shadow-2xl flex flex-col overflow-hidden ${darkMode ? 'bg-[#0F172A]' : 'bg-slate-50'}`}>
                    <DashboardNavbar />

                    <div className="flex-1 overflow-y-auto p-6 md:p-10">
                        <header className="mb-12 flex items-center justify-between">
                            <div>
                                <h1 className={`text-4xl font-black mb-2 flex items-center gap-3 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                    Star Exams <Star className="text-yellow-400 fill-yellow-400 animate-spin-slow" />
                                </h1>
                                <p className={`text-lg font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Show us what you learned! You've got this!</p>
                            </div>
                            <div className="hidden md:block">
                                <div className={`p-4 rounded-full border-4 border-dashed ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                                    <ClipboardList size={40} className="text-blue-500" />
                                </div>
                            </div>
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
                                <Loader2 className="w-16 h-16 animate-spin text-blue-500 mb-4" />
                                <p className="text-slate-400 font-bold uppercase tracking-widest">Gathering your exams...</p>
                            </div>
                        ) : exams.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-white/5 rounded-[3rem] border-8 border-slate-700/20">
                                <div className="p-8 bg-slate-800 rounded-full mb-8">
                                    <Star className="w-20 h-20 text-slate-600" />
                                </div>
                                <p className="text-3xl font-black text-slate-500 mb-2">No Exams Today!</p>
                                <p className="text-slate-600 font-medium">Go play and have fun! 🎈</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {exams.map((exam) => (
                                    <div key={exam._id} className={`relative overflow-hidden group rounded-[3rem] p-1 transition-all duration-500 ${darkMode ? 'bg-gradient-to-br from-blue-600/20 to-purple-600/20' : 'bg-white shadow-xl hover:shadow-2xl'
                                        }`}>
                                        <div className={`h-full w-full rounded-[2.8rem] p-8 md:p-10 ${darkMode ? 'bg-[#1E293B]' : 'bg-white'}`}>
                                            {/* Fun Status */}
                                            <div className="mb-8">
                                                <span className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${exam.submissionStatus === 'Submitted' ? 'bg-green-500 text-white' :
                                                    exam.submissionStatus === 'Absent' ? 'bg-red-500 text-white' :
                                                        'bg-indigo-600 text-white animate-pulse'
                                                    }`}>
                                                    {exam.submissionStatus}
                                                </span>
                                            </div>

                                            <div className="flex flex-col gap-6">
                                                <div className="flex items-start gap-6">
                                                    <div className={`p-6 rounded-3xl ${darkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-100 text-indigo-600'}`}>
                                                        <FileText size={48} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className={`text-3xl font-black mb-2 leading-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>{exam.title}</h3>
                                                        <p className="text-sm font-bold text-blue-500 uppercase tracking-widest">{exam.subjectId?.name} • {exam.totalMarks} Points</p>
                                                    </div>
                                                </div>

                                                <div className={`grid grid-cols-2 gap-6 p-6 rounded-3xl ${darkMode ? 'bg-slate-800/50' : 'bg-slate-50'}`}>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-2">Starts</p>
                                                        <p className={`text-base font-black ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                                            {new Date(exam.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-500 uppercase mb-2">Ends</p>
                                                        <p className={`text-base font-black ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                                            {new Date(exam.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Special Kid Timers */}
                                                {currentTime >= new Date(exam.startTime) && currentTime <= new Date(exam.endTime) && (
                                                    <div className="space-y-4">
                                                        <div className="flex items-center justify-between p-6 bg-blue-400 rounded-3xl shadow-lg shadow-blue-400/20">
                                                            <div className="flex items-center gap-4 text-white">
                                                                <Clock size={32} className="animate-spin-slow" />
                                                                <div>
                                                                    <p className="text-xs font-bold opacity-80">Submit Before</p>
                                                                    <span className="text-3xl font-black tracking-tighter">{formatTimeRemaining(exam.endTime)}</span>
                                                                </div>
                                                            </div>
                                                            <p className="hidden sm:block text-[10px] font-black uppercase text-white/50">Keep Going!</p>
                                                        </div>

                                                        {exam.canDownload && (
                                                            <div className="flex items-center justify-between p-6 bg-orange-400 rounded-3xl shadow-lg shadow-orange-400/20 animate-pulse">
                                                                <div className="flex items-center gap-4 text-white">
                                                                    <Download size={32} />
                                                                    <div>
                                                                        <p className="text-xs font-bold opacity-80">Download Ends</p>
                                                                        <span className="text-3xl font-black tracking-tighter">{formatDownloadTimer(exam.downloadDeadline)}</span>
                                                                    </div>
                                                                </div>
                                                                <p className="hidden sm:block text-[10px] font-black uppercase text-white/50">Hurry Up!</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Actions */}
                                                <div className="flex flex-col sm:flex-row gap-4 mt-4">
                                                    {exam.canDownload ? (
                                                        <a
                                                            href={exam.questionPaperUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex-1 py-6 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-3xl font-black text-sm uppercase tracking-widest transition-transform hover:scale-105 flex items-center justify-center gap-3 shadow-xl"
                                                        >
                                                            <Download size={24} />
                                                            Open Paper
                                                        </a>
                                                    ) : (
                                                        <button disabled className="flex-1 py-6 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-3xl font-black text-sm uppercase flex items-center justify-center gap-3 cursor-not-allowed">
                                                            Wait for it...
                                                        </button>
                                                    )}

                                                    {exam.canUpload ? (
                                                        <button
                                                            onClick={() => triggerUpload(exam._id)}
                                                            disabled={submittingId === exam._id}
                                                            className="flex-1 py-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-3xl font-black text-sm uppercase tracking-widest transition-transform hover:scale-105 flex items-center justify-center gap-3 shadow-xl shadow-blue-600/30"
                                                        >
                                                            {submittingId === exam._id ? <Loader2 className="animate-spin" /> : <Upload size={24} />}
                                                            Hand In
                                                        </button>
                                                    ) : exam.submissionStatus === 'Submitted' ? (
                                                        <div className="flex-1 py-6 bg-emerald-500/10 text-emerald-500 border-4 border-emerald-500/20 rounded-3xl font-black text-sm uppercase flex items-center justify-center gap-3">
                                                            <CheckCircle size={24} />
                                                            Turned In!
                                                        </div>
                                                    ) : (
                                                        <button disabled className="flex-1 py-6 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-3xl font-black text-sm uppercase flex items-center justify-center gap-3 cursor-not-allowed">
                                                            Locked
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Result with Stars */}
                                                {exam.submissionStatus === 'Result Published' && (
                                                    <div className={`mt-10 p-10 rounded-[2.5rem] border-8 border-yellow-400 bg-yellow-400/5 relative text-center overflow-hidden`}>
                                                        <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 animate-pulse"></div>
                                                        <p className="text-xs font-black text-yellow-600/60 uppercase tracking-[0.3em] mb-4">Your Amazing Score</p>
                                                        <div className="flex flex-col items-center">
                                                            <p className="text-7xl font-black text-yellow-600 mb-2">{exam.submission?.marksObtained}</p>
                                                            <p className="text-xl font-bold text-slate-500">out of {exam.totalMarks}</p>
                                                        </div>
                                                        {exam.submission?.remarks && (
                                                            <div className={`mt-8 p-6 rounded-2xl ${darkMode ? 'bg-slate-800' : 'bg-white shadow-sm'} italic text-sm text-slate-600`}>
                                                                " {exam.submission.remarks} "
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
        </PageWithSidebar>
    );
};

export default ExamPage;
