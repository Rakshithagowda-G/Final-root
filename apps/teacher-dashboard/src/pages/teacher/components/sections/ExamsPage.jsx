import React, { useState, useEffect, useRef } from 'react';
import { ClipboardList, Users, FileEdit, Download, Check, X, Loader2, AlertCircle, FileText, Upload, Clock, Calendar } from 'lucide-react';
import api from '../../../../lib/api';
import { toast } from 'sonner';

const ExamsPage = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("exams"); // "exams" or "submissions"
  const [selectedExam, setSelectedExam] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationData, setEvaluationData] = useState({
    marksObtained: '',
    remarks: '',
    submissionId: null
  });
  const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);

  const [visibleSections, setVisibleSections] = useState(new Set([0]));
  const sectionRefs = useRef([]);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teacher/exams');
      if (res.data.success) {
        setExams(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching exams:", error);
      toast.error("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async (examId) => {
    try {
      setLoadingSubmissions(true);
      const res = await api.get(`/teacher/exams/${examId}/submissions`);
      if (res.data.success) {
        setSubmissions(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
      toast.error("Failed to load submissions");
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleViewSubmissions = (exam) => {
    setSelectedExam(exam);
    setView("submissions");
    fetchSubmissions(exam._id);
  };

  const openEvaluationModal = (submission) => {
    setEvaluationData({
      marksObtained: submission.marksObtained || '',
      remarks: submission.remarks || '',
      submissionId: submission._id
    });
    setIsEvaluationModalOpen(true);
  };

  const handleEvaluate = async () => {
    if (!evaluationData.marksObtained || evaluationData.marksObtained < 0 || evaluationData.marksObtained > selectedExam.totalMarks) {
      toast.error(`Please enter valid marks (0 - ${selectedExam.totalMarks})`);
      return;
    }

    try {
      setIsEvaluating(true);
      const res = await api.post(`/teacher/exam-submissions/${evaluationData.submissionId}/evaluate`, {
        marksObtained: evaluationData.marksObtained,
        remarks: evaluationData.remarks
      });

      if (res.data.success) {
        toast.success("Submission evaluated successfully");
        fetchSubmissions(selectedExam._id);
        setIsEvaluationModalOpen(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Evaluation failed");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleFinalize = async () => {
    if (!window.confirm("Are you sure you want to finalize results? This will lock all marks and publish them to students.")) {
      return;
    }

    try {
      setIsFinalizing(true);
      const res = await api.post(`/teacher/exams/${selectedExam._id}/finalize`);
      if (res.data.success) {
        toast.success("Results finalized and published!");
        fetchExams();
        setView("exams");
      }
    } catch (error) {
      toast.error("Finalization failed");
    } finally {
      setIsFinalizing(false);
    }
  };

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [examToUpload, setExamToUpload] = useState(null);

  const handleUploadPaper = async (e) => {
    const file = e.target.files[0];
    if (!file || !examToUpload) return;

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('uploadType', 'exam');

      // 1. Upload file
      const uploadRes = await fetch('http://localhost:3002/api/upload/exam', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) throw new Error(uploadData.message || 'Upload failed');

      // 2. Update exam with URL
      const res = await api.post(`/teacher/exams/${examToUpload._id}/upload-paper`, {
        questionPaperUrl: uploadData.data.fileUrl
      });

      if (res.data.success) {
        toast.success("Question paper uploaded! Waiting for Admin approval.");
        fetchExams();
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload question paper");
    } finally {
      setIsUploading(false);
      setExamToUpload(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerUpload = (exam) => {
    setExamToUpload(exam);
    fileInputRef.current.click();
  };

  // Bidirectional Intersection Observer
  useEffect(() => {
    const observerOptions = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };
    const observers = sectionRefs.current.map((ref, index) => {
      if (!ref) return null;
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(() => setVisibleSections((prev) => new Set([...prev, index])), 50);
          }
        });
      }, observerOptions);
      observer.observe(ref);
      return observer;
    }).filter(Boolean);
    return () => observers.forEach((observer) => observer.disconnect());
  }, [view, exams.length]);

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500 p-2">
      {/* Header & Metrics */}
      <div
        ref={(el) => (sectionRefs.current[0] = el)}
        className={`grid grid-cols-1 lg:grid-cols-4 gap-6 transition-all duration-700 ${visibleSections.has(0) ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
      >
        <div className="lg:col-span-2 flex flex-col justify-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-2">Examination Center</h1>
          <p className="text-gray-500 font-medium">Oversee schedules, manage question papers, and grade submissions from a single hub.</p>
        </div>

        {/* Metric 1 */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform">
              <ClipboardList size={28} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Scheduled Exams</p>
              <p className="text-3xl font-bold text-gray-900">{exams.length}</p>
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl group-hover:scale-110 transition-transform">
              <Users size={28} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Submissions</p>
              <p className="text-3xl font-bold text-gray-900">{submissions.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleUploadPaper}
        className="hidden"
        accept=".pdf"
      />

      {view === "exams" ? (
        <div className="space-y-8">
          {/* Pending Actions */}
          {exams.filter(e => e.status === 'QUESTION_PENDING').length > 0 && (
            <div
              ref={(el) => (sectionRefs.current[1] = el)}
              className={`bg-white rounded-3xl border border-orange-100 shadow-sm p-8 relative overflow-hidden transition-all duration-700 ${visibleSections.has(1) ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50/50 rounded-full -mr-32 -mt-32 pointer-events-none"></div>
              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="p-2 bg-orange-100 text-orange-600 rounded-full animate-pulse">
                  <AlertCircle size={20} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Action Required: Upload Question Papers</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                {exams.filter(e => e.status === 'QUESTION_PENDING').map((exam) => (
                  <div key={`pending-${exam._id}`} className="bg-orange-50/30 p-5 rounded-2xl border border-orange-100 hover:border-orange-200 transition-colors">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-gray-900 line-clamp-1">{exam.title}</h4>
                      <span className="text-[10px] font-bold bg-white text-orange-600 px-2 py-1 rounded-full border border-orange-100 uppercase">Pending</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4 font-medium">
                      <span className="flex items-center gap-1"><Users size={12} /> {exam.classId?.name}</span>
                      <span className="flex items-center gap-1"><FileText size={12} /> {exam.subjectId?.name}</span>
                    </div>
                    <button
                      onClick={() => triggerUpload(exam)}
                      disabled={isUploading && examToUpload?._id === exam._id}
                      className="w-full py-2.5 bg-gray-900 text-white rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-black transition-all flex items-center justify-center gap-2"
                    >
                      {isUploading && examToUpload?._id === exam._id ? <Loader2 className="animate-spin w-3 h-3" /> : <Upload className="w-3 h-3" />}
                      Upload PDF
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Exam List */}
          <div
            ref={(el) => (sectionRefs.current[2] = el)}
            className={`transition-all duration-700 ${visibleSections.has(2) ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Scheduled Exams</h3>
              {/* Filter could go here */}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4 bg-white rounded-3xl border border-gray-100">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
                <p className="text-gray-500 font-medium">Syncing schedule...</p>
              </div>
            ) : exams.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-gray-100 border-dashed">
                <ClipboardList size={48} className="mb-4 text-gray-300" />
                <p className="text-gray-500 font-medium">No exams scheduled in your calendar.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {exams.filter(e => e.status !== 'QUESTION_PENDING').map((exam) => (
                  <div key={exam._id} className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                    <div className="flex justify-between items-start mb-4">
                      <span className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider border ${exam.status === 'SCHEDULED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        exam.status === 'QUESTION_UPLOADED' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                          'bg-gray-50 text-gray-600 border-gray-100'
                        }`}>
                        {exam.status.replace('_', ' ')}
                      </span>
                      {exam.questionPaperUrl && (
                        <a href={exam.questionPaperUrl} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-600 transition-colors" title="View Question Paper">
                          <FileText size={18} />
                        </a>
                      )}
                    </div>

                    <h4 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">{exam.title}</h4>

                    <div className="flex flex-wrap gap-2 mb-6">
                      <span className="px-2 py-1 rounded-lg bg-gray-50 text-gray-600 text-[10px] font-bold uppercase tracking-wide flex items-center gap-1">
                        <Users size={12} /> {exam.classId?.name}
                      </span>
                      <span className="px-2 py-1 rounded-lg bg-gray-50 text-gray-600 text-[10px] font-bold uppercase tracking-wide flex items-center gap-1">
                        <FileEdit size={12} /> {exam.subjectId?.name}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                          <Calendar size={14} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Date</p>
                          <p className="font-semibold">{new Date(exam.startTime).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                          <Clock size={14} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase">Time</p>
                          <p className="font-semibold">
                            {new Date(exam.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(exam.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleViewSubmissions(exam)}
                      className="w-full py-3 bg-gray-900 text-white rounded-2xl font-bold text-sm hover:bg-blue-600 transition-all shadow-lg hover:shadow-blue-500/20 flex items-center justify-center gap-2"
                    >
                      Review Submissions <Users size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Submissions View - Professional Table */
        <div
          ref={(el) => (sectionRefs.current[1] = el)}
          className={`bg-white rounded-3xl shadow-sm border border-gray-100 p-8 transition-all duration-700 ${visibleSections.has(1) ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 pb-8 border-b border-gray-100">
            <div>
              <button
                onClick={() => setView("exams")}
                className="text-gray-500 font-bold text-xs uppercase tracking-widest mb-3 hover:text-blue-600 transition-colors flex items-center gap-1 pl-1"
              >
                ← Back to Dashboard
              </button>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{selectedExam?.title}</h3>
              <div className="flex items-center gap-4 text-gray-500 font-medium text-sm">
                <span className="flex items-center gap-1"><Users size={14} /> {selectedExam?.classId?.name}</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span className="flex items-center gap-1"><FileText size={14} /> {selectedExam?.subjectId?.name}</span>
              </div>
            </div>

            {selectedExam?.status !== 'Results Published' && (
              <button
                onClick={handleFinalize}
                disabled={isFinalizing}
                className="px-8 py-3 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-500/20 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isFinalizing ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                Publish Results
              </button>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-100">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/50 text-gray-500 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Candidate</th>
                  <th className="px-6 py-4">Submitted At</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Score</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loadingSubmissions ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="animate-spin text-blue-500 w-8 h-8" />
                        <span className="text-gray-400 font-medium">Fetching submissions...</span>
                      </div>
                    </td>
                  </tr>
                ) : submissions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-20 text-center text-gray-400">
                      <div className="flex flex-col items-center gap-2">
                        <Users size={32} className="opacity-20" />
                        <span className="font-medium">No submissions received yet.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  submissions.map((sub) => (
                    <tr key={sub._id} className="hover:bg-gray-50/80 transition-colors group">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{sub.studentId?.name}</p>
                        <p className="text-xs text-gray-400 font-medium tracking-wide">{sub.studentId?.studentId}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-700">{new Date(sub.submissionDate).toLocaleDateString()}</span>
                          <span className="text-xs text-gray-400">{new Date(sub.submissionDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${sub.status === 'Evaluated' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                          {sub.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900">
                        {sub.status === 'Evaluated' ? (
                          <span className="text-emerald-600">{sub.marksObtained} <span className="text-gray-300 text-xs font-normal">/ {selectedExam.totalMarks}</span></span>
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {sub.answerSheetUrl && (
                            <a
                              href={sub.answerSheetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600 rounded-lg transition-colors"
                              title="Download PDF"
                            >
                              <Download size={18} />
                            </a>
                          )}
                          {!sub.isFinalized && (
                            <button
                              onClick={() => openEvaluationModal(sub)}
                              className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
                              title="Evaluate"
                            >
                              <FileEdit size={18} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Evaluation Modal - Clean Design */}
      {isEvaluationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 relative animate-in zoom-in-95 duration-300 border border-white/20">
            <button
              onClick={() => setIsEvaluationModalOpen(false)}
              className="absolute top-6 right-6 text-gray-300 hover:text-gray-900 p-2 hover:bg-gray-100 rounded-full transition-all"
            >
              <X size={20} />
            </button>

            <div className="mb-8">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                <Check size={24} />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Evaluate Student</h3>
              <p className="text-gray-500">Enter marks and feedback below.</p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Score Awarded</label>
                <div className="relative">
                  <input
                    type="number"
                    max={selectedExam?.totalMarks}
                    min="0"
                    value={evaluationData.marksObtained}
                    onChange={(e) => setEvaluationData({ ...evaluationData, marksObtained: e.target.value })}
                    className="w-full pl-4 pr-16 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none font-bold text-2xl transition-all"
                    placeholder="0"
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">
                    / {selectedExam?.totalMarks}
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Feedback / Remarks</label>
                <textarea
                  rows="3"
                  value={evaluationData.remarks}
                  onChange={(e) => setEvaluationData({ ...evaluationData, remarks: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all resize-none"
                  placeholder="Add a note for the student..."
                />
              </div>

              <button
                onClick={handleEvaluate}
                disabled={isEvaluating}
                className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-blue-600 transition-all shadow-lg hover:shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isEvaluating ? <Loader2 size={20} className="animate-spin" /> : <Check size={20} />}
                Save Evaluation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamsPage;
