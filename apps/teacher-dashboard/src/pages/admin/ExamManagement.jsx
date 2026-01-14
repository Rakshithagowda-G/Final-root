import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Trash, Calendar, Clock, Plus, Filter, Search, Check, X, FileText, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const ExamManagement = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        unitTestName: '',
        unitTestOrder: 1,
        classId: '',
        subjectId: '',
        totalMarks: 100,
        startTime: '',
        endTime: '',
        description: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    // Mock/Fetched Data
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]); // Needed? Might need to assign teacher.
    const [existingTestGroups, setExistingTestGroups] = useState([]);

    useEffect(() => {
        fetchExams();
        fetchFilterData();
    }, []);

    const fetchExams = async () => {
        try {
            setLoading(true);
            const response = await api.get('/admin/exams');
            if (response.data.success) {
                setExams(response.data.data);
                // Extract unique test groups for autocomplete
                const groups = [...new Set(response.data.data.map(e => e.unitTestName || e.title))].filter(Boolean);
                setExistingTestGroups(groups);
            }
        } catch (error) {
            console.error('Error fetching exams:', error);
            toast.error('Failed to load exams');
        } finally {
            setLoading(false);
        }
    };

    const fetchFilterData = async () => {
        try {
            const [classesRes, subjectsRes] = await Promise.all([
                api.get('/admin/classes'),
                api.get('/admin/subjects')
            ]);

            if (classesRes.data.success) setClasses(classesRes.data.data);
            if (subjectsRes.data.success) setSubjects(subjectsRes.data.data);
        } catch (error) {
            console.error('Error fetching filter data:', error);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.unitTestName || !formData.classId || !formData.subjectId || !formData.startTime || !formData.endTime) {
            toast.error("Please fill in all required fields");
            return;
        }

        try {
            setIsSubmitting(true);
            // Payload
            const payload = {
                ...formData,
                // Ensure date objects if needed, but string mostly works depending on backend
            };

            const res = await api.post('/admin/exams', payload);
            if (res.data.success) {
                toast.success('Exam scheduled successfully');
                setShowCreateForm(false);
                setFormData({
                    title: '',
                    unitTestName: '',
                    unitTestOrder: 1,
                    classId: '',
                    subjectId: '',
                    totalMarks: 100,
                    startTime: '',
                    endTime: '',
                    description: ''
                });
                fetchExams();
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to schedule exam');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (examId) => {
        if (!window.confirm("Are you sure? This will delete the exam and all submissions.")) return;
        try {
            await api.delete(`/admin/exams/${examId}`);
            toast.success("Exam deleted");
            setExams(exams.filter(e => e._id !== examId));
        } catch (error) {
            toast.error("Failed to delete exam");
        }
    };

    const filteredSubjects = formData.classId
        ? subjects.filter(s => s.classId === formData.classId || (s.classId && s.classId._id === formData.classId))
        : subjects;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Exam Management</h2>
                    <p className="text-gray-500">Schedule and manage examinations.</p>
                </div>
                {!showCreateForm ? (
                    <button
                        onClick={() => setShowCreateForm(true)}
                        className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-200"
                    >
                        <Plus size={20} /> Schedule New Exam
                    </button>
                ) : (
                    <button
                        onClick={() => setShowCreateForm(false)}
                        className="px-6 py-2.5 bg-white text-gray-700 border border-gray-200 rounded-xl font-bold hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                        <X size={20} /> Cancel
                    </button>
                )}
            </div>

            {showCreateForm && (
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-indigo-100 animate-in fade-in slide-in-from-top-4">
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <Calendar className="text-indigo-600" />
                        Schedule Exam
                    </h3>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Exam Title</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="e.g. Mathematics Final Exam"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                            />
                        </div>

                        {/* UNIT TEST GROUPING - REQUESTED FEATURE */}
                        <div className="md:col-span-1">
                            <label className="block text-sm font-bold text-indigo-700 mb-1 flex justify-between">
                                Test Group / Unit Name
                                <span className="text-xs font-normal text-gray-400">Group multiple exams together</span>
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    name="unitTestName"
                                    value={formData.unitTestName}
                                    onChange={handleInputChange}
                                    list="testGroups"
                                    placeholder="e.g. Unit Test 1"
                                    className="w-full px-4 py-3 bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none font-semibold"
                                />
                                <datalist id="testGroups">
                                    {existingTestGroups.map((group, idx) => (
                                        <option key={idx} value={group} />
                                    ))}
                                </datalist>
                            </div>
                        </div>

                        <div className="md:col-span-1">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Group Order</label>
                            <input
                                type="number"
                                name="unitTestOrder"
                                value={formData.unitTestOrder}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Class</label>
                            <select
                                name="classId"
                                value={formData.classId}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                            >
                                <option value="">Select Class</option>
                                {classes.map(c => (
                                    <option key={c._id} value={c._id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Subject</label>
                            <select
                                name="subjectId"
                                value={formData.subjectId}
                                onChange={handleInputChange}
                                disabled={!formData.classId}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none disabled:opacity-50"
                            >
                                <option value="">Select Subject</option>
                                {filteredSubjects.map(s => (
                                    <option key={s._id} value={s._id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Start Time</label>
                            <input
                                type="datetime-local"
                                name="startTime"
                                value={formData.startTime}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">End Time</label>
                            <input
                                type="datetime-local"
                                name="endTime"
                                value={formData.endTime}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Total Marks</label>
                            <input
                                type="number"
                                name="totalMarks"
                                value={formData.totalMarks}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                            />
                        </div>

                        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                            <button
                                type="button"
                                onClick={() => setShowCreateForm(false)}
                                className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 disabled:opacity-70 flex items-center gap-2"
                            >
                                {isSubmitting ? 'Scheduling...' : 'Confirm Schedule'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Exam List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 font-bold text-xs uppercase tracking-wider border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Title / Group</th>
                            <th className="px-6 py-4">Class / Subject</th>
                            <th className="px-6 py-4">Date & Time</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr><td colSpan="5" className="p-10 text-center text-gray-400">Loading exams...</td></tr>
                        ) : exams.length === 0 ? (
                            <tr><td colSpan="5" className="p-10 text-center text-gray-400">No exams scheduled.</td></tr>
                        ) : (
                            exams.map(exam => (
                                <tr key={exam._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${exam.status === 'Results Published' ? 'bg-green-100 text-green-700' :
                                                exam.status === 'SCHEDULED' ? 'bg-indigo-100 text-indigo-700' :
                                                    'bg-orange-100 text-orange-700'
                                            }`}>
                                            {exam.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <p className="font-bold text-gray-800">{exam.title}</p>
                                        <p className="text-xs text-indigo-600 font-bold bg-indigo-50 inline-block px-1.5 py-0.5 rounded mt-1">
                                            {exam.unitTestName || 'No Group'}
                                        </p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm">
                                            <span className="font-bold text-gray-700">{exam.classId?.name}</span>
                                            <span className="text-gray-400 mx-2">•</span>
                                            <span className="text-gray-600">{exam.subjectId?.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm text-gray-600">
                                            {new Date(exam.startTime).toLocaleDateString()}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            {new Date(exam.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(exam.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleDelete(exam._id)}
                                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete Exam"
                                        >
                                            <Trash size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ExamManagement;
