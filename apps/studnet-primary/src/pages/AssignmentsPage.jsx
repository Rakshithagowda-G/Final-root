import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ClipboardList,
    Search,
    Filter,
    Calendar,
    ChevronRight,
    Download,
    Upload,
    CheckCircle2,
    Clock,
    AlertCircle,
    FileText,
    Loader2,
    X
} from 'lucide-react';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { useTheme } from '../context/ThemeContext';
import { getAssignmentsList, getDownloadUrl, submitAssignment } from '../lib/api';
import { toast } from 'sonner';

const AssignmentsPage = () => {
    const { mode } = useTheme();
    const isDark = mode === 'dark';

    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [submittingId, setSubmittingId] = useState(null);

    const fileInputRef = useRef(null);
    const [selectedAssignment, setSelectedAssignment] = useState(null);

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            setLoading(true);
            const searchParams = new URLSearchParams(window.location.search);
            const studentId = searchParams.get('studentId') || 'STU003';
            const data = await getAssignmentsList(studentId);
            setAssignments(Array.isArray(data) ? data : []);
            setError(null);
        } catch (err) {
            console.error('Error fetching assignments:', err);
            setError('Failed to load assignments.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (assignmentId) => {
        try {
            const searchParams = new URLSearchParams(window.location.search);
            const studentId = searchParams.get('studentId') || 'STU003';
            const data = await getDownloadUrl(assignmentId, studentId);
            if (data.fileUrl) {
                window.open(data.fileUrl, '_blank');
                toast.success('Download started');
            }
        } catch (err) {
            console.error('Error downloading:', err);
            toast.error('Failed to download file');
        }
    };

    const handleSubmitClick = (assignment) => {
        if (assignment.status === 'Submitted') {
            toast.info('Assignment already submitted');
            return;
        }
        setSelectedAssignment(assignment);
        fileInputRef.current?.click();
    };


    const handleFileChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file || !selectedAssignment) return;

        if (file.size > 10 * 1024 * 1024) {
            toast.error('File size must be less than 10MB');
            return;
        }

        try {
            setSubmittingId(selectedAssignment.assignmentId);

            // Upload file to backend
            const formData = new FormData();
            formData.append('file', file);
            formData.append('uploadType', 'submission');

            const uploadResponse = await fetch('http://localhost:3002/api/student/upload/submission', {
                method: 'POST',
                body: formData,
                credentials: 'include'
            });

            if (!uploadResponse.ok) {
                throw new Error('File upload failed');
            }

            const uploadData = await uploadResponse.json();
            const fileUrl = uploadData.data.fileUrl;

            const searchParams = new URLSearchParams(window.location.search);
            const studentId = searchParams.get('studentId') || 'STU003';

            await submitAssignment(selectedAssignment.assignmentId, fileUrl, studentId);

            toast.success('Assignment submitted successfully!');
            fetchAssignments(); // Refresh list
        } catch (err) {
            console.error('Error submitting:', err);
            toast.error(err.message || 'Failed to submit assignment');
        } finally {
            setSubmittingId(null);
            setSelectedAssignment(null);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const filteredAssignments = assignments.filter(asg => {
        const matchesSearch = asg.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asg.subject.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'All' || asg.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Submitted': return 'text-green-500 bg-green-500/10';
            case 'Approved': return 'text-emerald-600 bg-emerald-600/10';
            case 'Declined': return 'text-red-600 bg-red-600/10';
            case 'Reviewed': return 'text-purple-500 bg-purple-500/10';
            case 'Pending': return 'text-orange-500 bg-orange-500/10';
            case 'Overdue': return 'text-red-500 bg-red-500/10';
            default: return 'text-gray-500 bg-gray-500/10';
        }
    };

    return (
        <PageWithSidebar>
            <div className={`min-h-screen p-4 md:p-8 transition-colors duration-300 ${isDark ? 'bg-[#0F1115] text-white' : 'bg-gray-50 text-gray-900'}`}>
                <div className="max-w-6xl mx-auto space-y-8">

                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <motion.h1
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-3xl font-bold tracking-tight"
                            >
                                My Assignments
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className={`mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
                            >
                                Manage and submit your school work here.
                            </motion.p>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-3"
                        >
                            <div className={`flex items-center px-4 py-2 rounded-2xl border ${isDark ? 'bg-[#181B21] border-gray-800' : 'bg-white border-gray-200'} shadow-sm`}>
                                <Search size={18} className="text-gray-400 mr-2" />
                                <input
                                    type="text"
                                    placeholder="Search assignments..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="bg-transparent border-none outline-none text-sm w-40 md:w-60"
                                />
                            </div>

                            <div className="relative group">
                                <button className={`p-2 rounded-2xl border ${isDark ? 'bg-[#181B21] border-gray-800 hover:bg-[#232730]' : 'bg-white border-gray-200 hover:bg-gray-50'} transition-colors`}>
                                    <Filter size={18} className="text-gray-400" />
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* Stats Bar */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: 'Total', value: assignments.length, icon: ClipboardList, color: 'text-blue-500' },
                            { label: 'Pending', value: assignments.filter(a => a.status === 'Pending').length, icon: Clock, color: 'text-orange-500' },
                            { label: 'Submitted', value: assignments.filter(a => a.status === 'Submitted').length, icon: CheckCircle2, color: 'text-green-500' },
                            { label: 'Overdue', value: assignments.filter(a => a.dueDate < new Date().toISOString().split('T')[0] && a.status !== 'Submitted').length, icon: AlertCircle, color: 'text-red-500' },
                        ].map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className={`p-4 rounded-3xl border ${isDark ? 'bg-[#181B21] border-gray-800' : 'bg-white border-gray-200'} shadow-sm`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-xl bg-gray-500/10 ${stat.color}`}>
                                        <stat.icon size={20} />
                                    </div>
                                    <div>
                                        <p className={`text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{stat.label}</p>
                                        <p className="text-xl font-bold">{stat.value}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Filters */}
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {['All', 'Pending', 'Submitted'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${filterStatus === status
                                    ? (isDark ? 'bg-white text-black' : 'bg-gray-900 text-white')
                                    : (isDark ? 'bg-[#181B21] text-gray-400 hover:bg-[#232730]' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200')
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>

                    {/* Assignments Grid/List */}
                    <div className="space-y-4">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20">
                                <Loader2 className="w-12 h-12 animate-spin text-purple-600 mb-4" />
                                <p className="text-gray-500 animate-pulse">Loading your assignments...</p>
                            </div>
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="bg-red-500/10 p-4 rounded-full mb-4">
                                    <AlertCircle size={40} className="text-red-500" />
                                </div>
                                <h3 className="text-xl font-bold mb-2">Oops! Something went wrong</h3>
                                <p className="text-gray-500 mb-6">{error}</p>
                                <button
                                    onClick={fetchAssignments}
                                    className="px-6 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition"
                                >
                                    Retry Now
                                </button>
                            </div>
                        ) : filteredAssignments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-200 rounded-3xl opacity-50">
                                <ClipboardList size={60} className="text-gray-400 mb-4" />
                                <p className="text-lg font-medium">No assignments found matching your criteria</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                <AnimatePresence mode='popLayout'>
                                    {filteredAssignments.map((asg, idx) => (
                                        <motion.div
                                            layout
                                            key={asg.assignmentId}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.3, delay: idx * 0.05 }}
                                            className={`group p-6 rounded-3xl border transition-all duration-300 ${isDark
                                                ? 'bg-[#181B21] border-gray-800 hover:border-gray-700 hover:bg-[#232730]'
                                                : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-xl'
                                                }`}
                                        >
                                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                                <div className="flex items-start gap-4">
                                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${isDark ? 'bg-[#0F1115]' : 'bg-gray-100'}`}>
                                                        <FileText className={isDark ? 'text-[#06B6D4]' : 'text-purple-600'} size={28} />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-1">
                                                            <span className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-[#06B6D4]' : 'text-purple-600'}`}>
                                                                {asg.subject}
                                                            </span>
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusColor(asg.status)}`}>
                                                                {asg.status}
                                                            </span>
                                                        </div>
                                                        <h3 className="text-lg font-bold group-hover:text-purple-600 transition-colors uppercase">
                                                            {asg.title}
                                                        </h3>
                                                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                                                            <div className="flex items-center gap-1.5">
                                                                <Calendar size={14} />
                                                                <span>Due: {new Date(asg.dueDate).toLocaleDateString()}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1.5">
                                                                <FileText size={14} />
                                                                <span>Teacher: {asg.teacher}</span>
                                                            </div>
                                                        </div>
                                                        {asg.status === 'Reviewed' && (
                                                            <div className={`mt-3 p-3 rounded-2xl border ${isDark ? 'bg-purple-500/5 border-purple-500/20' : 'bg-purple-50 border-purple-100'}`}>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <CheckCircle2 size={14} className="text-purple-600" />
                                                                    <span className="text-xs font-bold text-purple-600 uppercase">Grade: {asg.grade}/100</span>
                                                                </div>
                                                                {asg.feedback && (
                                                                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'} italic`}>
                                                                        "{asg.feedback}"
                                                                    </p>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-3">
                                                    <button
                                                        onClick={() => handleDownload(asg.assignmentId)}
                                                        className={`flex-1 lg:flex-none px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 font-medium transition-all duration-300 ${isDark ? 'bg-[#232730] hover:bg-[#2C323D]' : 'bg-gray-100 hover:bg-gray-200'
                                                            }`}
                                                    >
                                                        <Download size={18} />
                                                        Download
                                                    </button>

                                                    <button
                                                        disabled={asg.status === 'Submitted' || asg.status === 'Reviewed' || submittingId === asg.assignmentId}
                                                        onClick={() => handleSubmitClick(asg)}
                                                        className={`flex-1 lg:flex-none px-5 py-2.5 rounded-2xl flex items-center justify-center gap-2 font-medium transition-all duration-300 ${asg.status === 'Submitted' || asg.status === 'Reviewed'
                                                            ? 'bg-green-500/20 text-green-500 cursor-default'
                                                            : submittingId === asg.assignmentId
                                                                ? 'bg-purple-600/50 cursor-wait'
                                                                : 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-600/20 hover:scale-[1.02]'
                                                            }`}
                                                    >
                                                        {submittingId === asg.assignmentId ? (
                                                            <>
                                                                <Loader2 size={18} className="animate-spin" />
                                                                Submitting...
                                                            </>
                                                        ) : asg.status === 'Submitted' || asg.status === 'Reviewed' ? (
                                                            <>
                                                                <CheckCircle2 size={18} />
                                                                {asg.status}
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Upload size={18} />
                                                                Submit Work
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.docx,.zip"
            />
        </PageWithSidebar>
    );
};

export default AssignmentsPage;
