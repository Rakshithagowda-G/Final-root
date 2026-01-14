import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { Trash, FileText, Download, Search, Filter } from 'lucide-react';
import { toast } from 'sonner';

const NotesManagement = () => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        classId: '',
        subjectId: '',
        teacherId: ''
    });

    // Mock data for filters (in a real app, you'd fetch these from APIs)
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [teachers, setTeachers] = useState([]);

    useEffect(() => {
        fetchNotes();
        fetchFilterData();
    }, []);

    const fetchNotes = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams();
            if (filters.classId) queryParams.append('classId', filters.classId);
            if (filters.subjectId) queryParams.append('subjectId', filters.subjectId);
            if (filters.teacherId) queryParams.append('teacherId', filters.teacherId);

            const response = await api.get(`/admin/library?${queryParams.toString()}`);
            if (response.data.success) {
                setNotes(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching notes:', error);
            toast.error('Failed to load notes');
        } finally {
            setLoading(false);
        }
    };

    const fetchFilterData = async () => {
        try {
            // Fetch classes, subjects, teachers for dropdowns
            // Assuming these endpoints exist or using generic ones
            const [classesRes, subjectsRes, teachersRes] = await Promise.all([
                api.get('/admin/classes'),
                api.get('/admin/subjects'),
                api.get('/admin/teachers')
            ]);

            if (classesRes.data.success) setClasses(classesRes.data.data);
            if (subjectsRes.data.success) setSubjects(subjectsRes.data.data);
            if (teachersRes.data.success) setTeachers(teachersRes.data.data);
        } catch (error) {
            console.error('Error fetching filter data:', error);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const applyFilters = (e) => {
        e.preventDefault();
        fetchNotes();
    };

    const handleDelete = async (noteId) => {
        if (!window.confirm('Are you sure you want to delete this note? This action cannot be undone.')) return;

        try {
            await api.delete(`/admin/notes/${noteId}`);
            toast.success('Note deleted successfully');
            setNotes(notes.filter(n => n._id !== noteId));
        } catch (error) {
            console.error('Error deleting note:', error);
            toast.error('Failed to delete note');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Notes Management</h2>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                        {notes.length} Notes Total
                    </span>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <form onSubmit={applyFilters} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Class</label>
                        <select
                            name="classId"
                            value={filters.classId}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Classes</option>
                            {classes.map(c => (
                                <option key={c._id} value={c._id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1 w-full">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Subject</label>
                        <select
                            name="subjectId"
                            value={filters.subjectId}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Subjects</option>
                            {subjects.map(s => (
                                <option key={s._id} value={s._id}>{s.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1 w-full">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Teacher</label>
                        <select
                            name="teacherId"
                            value={filters.teacherId}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Teachers</option>
                            {teachers.map(t => (
                                <option key={t._id} value={t._id}>{t.name}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors flex items-center gap-2"
                    >
                        <Filter size={16} />
                        Filter
                    </button>
                    {(filters.classId || filters.subjectId || filters.teacherId) && (
                        <button
                            type="button"
                            onClick={() => {
                                setFilters({ classId: '', subjectId: '', teacherId: '' });
                                setTimeout(fetchNotes, 0); // Trigger fetch after state update (hacky, ideally use useEffect on filters or ref)
                            }}
                            className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm"
                        >
                            Clear
                        </button>
                    )}
                </form>
            </div>

            {/* Notes Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-gray-500">Loading notes...</div>
                ) : notes.length === 0 ? (
                    <div className="p-12 text-center flex flex-col items-center text-gray-500">
                        <FileText size={48} className="text-gray-300 mb-3" />
                        <p>No notes found matching your criteria.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Title / Description</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Class & Subject</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Uploaded By</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm">Date</th>
                                    <th className="px-6 py-4 font-semibold text-gray-600 text-sm text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {notes.map((note) => (
                                    <tr key={note._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900">{note.title}</div>
                                            <div className="text-sm text-gray-500 truncate max-w-[200px]">{note.description}</div>
                                            <div className="text-xs text-blue-600 mt-1">{note.chapterName}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-800">{note.classId?.name}</div>
                                            <div className="text-sm text-gray-500">{note.subjectId?.name}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-800">{note.uploadedBy?.name || 'Unknown'}</div>
                                            <div className="text-xs text-gray-500">{note.uploadedBy?.email}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(note.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <a
                                                    href={note.fileUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                                    title="View PDF"
                                                >
                                                    <Download size={18} />
                                                </a>
                                                <button
                                                    onClick={() => handleDelete(note._id)}
                                                    className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                                    title="Delete Note"
                                                >
                                                    <Trash size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotesManagement;
