import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Pin, PinOff, Calendar, BookOpen, Users } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../../../lib/api';
import { useAuth } from '../../../../context/AuthContext';

export default function AnnouncementsPage() {
    const [announcements, setAnnouncements] = useState([]);
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        classId: '',
        subjectId: '',
        type: 'General',
        isPinned: false
    });

    const { logout } = useAuth();

    useEffect(() => {
        fetchAnnouncements();
        fetchClasses();
    }, []);

    const handleAuthError = (error) => {
        if (error.response?.status === 401) {
            logout();
            return true;
        }
        return false;
    };

    const fetchAnnouncements = async () => {
        try {
            const response = await api.get('/teacher/announcements');
            setAnnouncements(response.data.data);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            if (!handleAuthError(error)) {
                toast.error(error.response?.data?.message || 'Failed to load announcements. Please check if the server is running.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchClasses = async () => {
        try {
            const response = await api.get('/teacher/unique-classes');
            setClasses(response.data.data);
        } catch (error) {
            console.error('Error fetching classes:', error);
            handleAuthError(error);
        }
    };

    const fetchSubjects = async (classId) => {
        if (!classId) {
            setSubjects([]);
            return;
        }
        try {
            const response = await api.get(`/teacher/classes/${classId}/subjects`);
            setSubjects(response.data.data);
        } catch (error) {
            console.error('Error fetching subjects:', error);
            handleAuthError(error);
        }
    };

    const handleClassChange = (classId) => {
        setFormData({ ...formData, classId, subjectId: '' });
        fetchSubjects(classId);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.message || !formData.classId) {
            toast.error('Please fill in all required fields');
            return;
        }

        try {
            if (editingAnnouncement) {
                await api.put(`/teacher/announcements/${editingAnnouncement._id}`, formData);
            } else {
                await api.post('/teacher/announcements', formData);
            }

            toast.success(editingAnnouncement ? 'Announcement updated!' : 'Announcement created!');
            fetchAnnouncements();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving announcement:', error);
            if (!handleAuthError(error)) {
                toast.error(error.response?.data?.message || 'Failed to save announcement');
            }
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this announcement?')) return;

        try {
            await api.delete(`/teacher/announcements/${id}`);
            toast.success('Announcement deleted!');
            fetchAnnouncements();
        } catch (error) {
            console.error('Error deleting announcement:', error);
            if (!handleAuthError(error)) {
                toast.error(error.response?.data?.message || 'Failed to delete announcement');
            }
        }
    };

    const handleEdit = (announcement) => {
        setEditingAnnouncement(announcement);
        setFormData({
            title: announcement.title,
            message: announcement.message,
            classId: announcement.classId?._id || announcement.classId || '',
            subjectId: announcement.subjectId?._id || announcement.subjectId || '',
            type: announcement.type || 'General',
            isPinned: announcement.isPinned || false
        });
        if (announcement.classId) {
            fetchSubjects(announcement.classId?._id || announcement.classId);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingAnnouncement(null);
        setSubjects([]);
        setFormData({
            title: '',
            message: '',
            classId: '',
            subjectId: '',
            type: 'General',
            isPinned: false
        });
    };

    const togglePin = async (announcement) => {
        try {
            await api.put(`/teacher/announcements/${announcement._id}`, {
                isPinned: !announcement.isPinned
            });

            toast.success(announcement.isPinned ? 'Unpinned!' : 'Pinned!');
            fetchAnnouncements();
        } catch (error) {
            console.error('Error toggling pin:', error);
            if (!handleAuthError(error)) {
                toast.error(error.response?.data?.message || 'Failed to update announcement');
            }
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'Academic': return 'bg-blue-100 text-blue-700';
            case 'Event': return 'bg-purple-100 text-purple-700';
            case 'General': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
                    <p className="text-gray-600 mt-1">Manage class announcements</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    New Announcement
                </button>
            </div>

            {/* Announcements List */}
            <div className="grid gap-4">
                {announcements.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <p className="text-gray-500">No announcements yet. Create your first one!</p>
                    </div>
                ) : (
                    announcements.map((announcement) => (
                        <div
                            key={announcement._id}
                            className={`bg-white rounded-lg shadow-sm border-l-4 p-6 ${announcement.isPinned ? 'border-yellow-500 bg-yellow-50' : 'border-blue-500'
                                }`}
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {announcement.title}
                                        </h3>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(announcement.type)}`}>
                                            {announcement.type}
                                        </span>
                                        {announcement.isPinned && (
                                            <span className="flex items-center gap-1 text-yellow-600 text-sm font-medium">
                                                <Pin size={14} />
                                                Pinned
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-gray-700 mb-4">{announcement.message}</p>
                                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                        <div className="flex items-center gap-1">
                                            <Users size={16} />
                                            <span>{announcement.className}</span>
                                        </div>
                                        {announcement.subjectName && (
                                            <div className="flex items-center gap-1">
                                                <BookOpen size={16} />
                                                <span>{announcement.subjectName}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1">
                                            <Calendar size={16} />
                                            <span>{new Date(announcement.issuedDate).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 ml-4">
                                    <button
                                        onClick={() => togglePin(announcement)}
                                        className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                                        title={announcement.isPinned ? 'Unpin' : 'Pin'}
                                    >
                                        {announcement.isPinned ? <PinOff size={18} /> : <Pin size={18} />}
                                    </button>
                                    <button
                                        onClick={() => handleEdit(announcement)}
                                        className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                        title="Edit"
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(announcement._id)}
                                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                {editingAnnouncement ? 'Edit Announcement' : 'New Announcement'}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Title <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Enter announcement title"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Message <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        rows="4"
                                        placeholder="Enter announcement message"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Class <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={formData.classId}
                                            onChange={(e) => handleClassChange(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            required
                                            disabled={editingAnnouncement}
                                        >
                                            <option value="">Select class</option>
                                            {classes.map((cls) => (
                                                <option key={cls._id} value={cls._id}>
                                                    {cls.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Subject (Optional)
                                        </label>
                                        <select
                                            value={formData.subjectId}
                                            onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-50 disabled:cursor-not-allowed"
                                            disabled={editingAnnouncement || !formData.classId}
                                        >
                                            <option value="">All subjects</option>
                                            {subjects.map((sub) => (
                                                <option key={sub._id} value={sub._id}>
                                                    {sub.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Type
                                        </label>
                                        <select
                                            value={formData.type}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="General">General</option>
                                            <option value="Academic">Academic</option>
                                            <option value="Event">Event</option>
                                        </select>
                                    </div>

                                    <div className="flex items-end">
                                        <label className="flex items-center gap-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.isPinned}
                                                onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                                                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                            <span className="text-sm font-medium text-gray-700">Pin this announcement</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="submit"
                                        className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                    >
                                        {editingAnnouncement ? 'Update' : 'Create'} Announcement
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
