// Notes Page component 
import React, { useState, useEffect, useRef } from 'react';
import { Upload, Edit, Trash, FileText, Download, BookOpen, Layers } from 'lucide-react';
import api from '../../../../lib/api';
import { toast } from 'sonner';

const NotesPage = () => {
  const [view, setView] = useState("upload");
  const [uploadedNotes, setUploadedNotes] = useState([]);
  const [visibleSections, setVisibleSections] = useState(new Set([0]));
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    classId: '',
    subjectId: '',
    chapterName: '',
    description: '',
    file: null
  });

  const sectionRefs = useRef([]);

  // Animation Observer
  useEffect(() => {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    const observers = sectionRefs.current.map((ref, index) => {
      if (!ref) return null;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setTimeout(() => {
                setVisibleSections((prev) => new Set([...prev, index]));
              }, 50);
            }
          });
        },
        observerOptions
      );

      observer.observe(ref);
      return observer;
    });

    return () => {
      observers.forEach((observer) => observer && observer.disconnect());
    };
  }, [view]);

  // Fetch Initial Data
  useEffect(() => {
    fetchNotes();
    fetchClasses();
  }, []);

  const fetchNotes = async () => {
    try {
      const response = await api.get('/teacher/notes');
      if (response.data.success) {
        setUploadedNotes(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching notes:', error);
      toast.error('Failed to load notes');
    }
  };

  const fetchClasses = async () => {
    try {
      // Assuming this endpoint exists based on other pages, or we use unique-classes
      const response = await api.get('/teacher/unique-classes');
      if (response.data.success) {
        setClasses(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleClassChange = async (e) => {
    const classId = e.target.value;
    setFormData({ ...formData, classId, subjectId: '' });

    if (classId) {
      try {
        const response = await api.get(`/teacher/classes/${classId}/subjects`);
        if (response.data.success) {
          setSubjects(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching subjects:', error);
      }
    } else {
      setSubjects([]);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Only PDF files are allowed');
        return;
      }
      if (file.size > 20 * 1024 * 1024) { // 20MB
        toast.error('File size must be less than 20MB');
        return;
      }
      setFormData({
        ...formData,
        file: file
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.classId || !formData.subjectId || !formData.chapterName || !formData.file) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);

    try {
      // 1. Upload File
      const uploadData = new FormData();
      uploadData.append('file', formData.file);

      const uploadResponse = await api.post('/upload/note', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (!uploadResponse.data.success) {
        throw new Error('File upload failed');
      }

      const fileUrl = uploadResponse.data.data.fileUrl;

      // 2. Create Note
      const noteData = {
        title: formData.title,
        description: formData.description,
        classId: formData.classId,
        subjectId: formData.subjectId,
        chapterName: formData.chapterName,
        fileUrl: fileUrl
      };

      await api.post('/teacher/notes', noteData);

      toast.success('Note uploaded successfully!');

      // Reset form
      setFormData({
        title: '',
        classId: '',
        subjectId: '',
        chapterName: '',
        description: '',
        file: null
      });

      // Refresh list
      fetchNotes();

    } catch (error) {
      console.error('Error uploading note:', error);
      toast.error(error.response?.data?.message || 'Error uploading note');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;

    try {
      await api.delete(`/teacher/notes/${noteId}`);
      toast.success('Note deleted successfully');
      setUploadedNotes(uploadedNotes.filter(n => n._id !== noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
      toast.error('Failed to delete note');
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Buttons */}
      <div
        ref={(el) => (sectionRefs.current[0] = el)}
        className={`flex gap-4 transition-all duration-1000 ease-out ${visibleSections.has(0) ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'
          }`}
      >
        <button
          onClick={() => setView("upload")}
          className={`py-2 px-5 font-medium rounded-3xl shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl ${view === "upload"
              ? "bg-[#2F69FF] text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
        >
          Upload New Note
        </button>
        <button
          onClick={() => setView("view")}
          className={`py-2 px-5 font-medium rounded-3xl shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl ${view === "view"
              ? "bg-[#2F69FF] text-white"
              : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
        >
          View Previously Added Notes
        </button>
      </div>

      {/* Upload View */}
      {view === "upload" && (
        <div
          ref={(el) => (sectionRefs.current[1] = el)}
          className={`grid grid-cols-1 lg:grid-cols-2 gap-6 transition-all duration-1000 ease-out ${visibleSections.has(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
            }`}
        >
          {/* Upload Form */}
          <div className="p-6 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300">
            <h3 className="text-lg font-semibold mb-4">Upload New Note</h3>
            <form className="space-y-4" onSubmit={handleSubmit}>

              {/* Title */}
              <div className="animate-fade-in-stagger" style={{ animationDelay: '0ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Note Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                  placeholder="e.g. Algebra Basics"
                  required
                />
              </div>

              {/* Class Selection */}
              <div className="animate-fade-in-stagger" style={{ animationDelay: '50ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Class <span className="text-red-500">*</span>
                </label>
                <select
                  name="classId"
                  value={formData.classId}
                  onChange={handleClassChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                  required
                >
                  <option value="">Select Class</option>
                  {classes.map(cls => (
                    <option key={cls._id} value={cls._id}>{cls.name} {cls.section ? `- ${cls.section}` : ''}</option>
                  ))}
                </select>
              </div>

              {/* Subject Selection */}
              <div className="animate-fade-in-stagger" style={{ animationDelay: '100ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject <span className="text-red-500">*</span>
                </label>
                <select
                  name="subjectId"
                  value={formData.subjectId}
                  onChange={handleInputChange}
                  disabled={!formData.classId}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 disabled:bg-gray-100"
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              {/* Chapter Name */}
              <div className="animate-fade-in-stagger" style={{ animationDelay: '150ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Chapter Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="chapterName"
                  value={formData.chapterName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                  placeholder="e.g. Chapter 1: Introduction"
                  required
                />
              </div>

              {/* Description */}
              <div className="animate-fade-in-stagger" style={{ animationDelay: '200ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                  rows="3"
                  placeholder="Add a short description..."
                ></textarea>
              </div>

              {/* File Upload */}
              <div className="animate-fade-in-stagger" style={{ animationDelay: '300ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Upload PDF <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-3xl hover:border-blue-400 transition-all duration-300 hover:scale-102">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400 transition-transform duration-300 hover:scale-110" />
                    <div className="flex text-sm text-gray-600 justify-center">
                      <label className="relative cursor-pointer rounded-md font-medium text-[#2F69FF] hover:text-blue-700">
                        <span>Upload a file</span>
                        <input
                          type="file"
                          className="sr-only"
                          accept=".pdf"
                          onChange={handleFileChange}
                          required
                        />
                      </label>
                    </div>
                    <p className="text-xs text-gray-500">PDF only (Max 20MB)</p>
                    {formData.file && (
                      <p className="text-sm text-blue-600 font-medium mt-2 animate-scale-in">
                        ✓ {formData.file.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-2 px-6 bg-[#2F69FF] text-white font-medium rounded-lg shadow-md hover:bg-blue-700 hover:scale-105 transition-all duration-300 animate-fade-in-stagger ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                style={{ animationDelay: '400ms' }}
              >
                {loading ? 'Uploading...' : 'Upload Note'}
              </button>
            </form>
          </div>

          {/* Recent Uploads Side Panel */}
          <div className="p-6 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300">
            <h3 className="text-lg font-semibold mb-4">Recent Uploads</h3>
            {uploadedNotes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400 animate-fade-in">
                <FileText size={64} className="mb-4 animate-bounce-slow" />
                <p className="text-lg font-medium">No notes uploaded yet</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
                {uploadedNotes.slice(0, 5).map((note, idx) => (
                  <div
                    key={note._id}
                    className="p-4 rounded-2xl shadow-sm bg-blue-50 hover:shadow-md hover:scale-102 transition-all duration-300 animate-fade-in-stagger"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-base text-gray-800">{note.title}</h4>
                        <p className="text-xs text-gray-500 mt-1">{note.classId?.name} • {note.subjectId?.name}</p>
                        <p className="text-xs text-gray-500">{note.chapterName}</p>
                      </div>
                      <button
                        onClick={() => handleDelete(note._id)}
                        className="text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* View Notes Table View */}
      {view === "view" && (
        <div
          ref={(el) => (sectionRefs.current[1] = el)}
          className={`p-6 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-1000 ease-out ${visibleSections.has(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
            }`}
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Your Notes Library</h3>
            <button
              onClick={fetchNotes}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Refresh
            </button>
          </div>

          {uploadedNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400 animate-fade-in">
              <FileText size={80} className="mb-4 animate-bounce-slow" />
              <p className="text-xl font-medium">No notes available</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="p-4 font-semibold text-gray-600">Title</th>
                    <th className="p-4 font-semibold text-gray-600">Class</th>
                    <th className="p-4 font-semibold text-gray-600">Subject</th>
                    <th className="p-4 font-semibold text-gray-600">Chapter</th>
                    <th className="p-4 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {uploadedNotes.map((note) => (
                    <tr key={note._id} className="border-b border-gray-50 hover:bg-blue-50 transition-colors">
                      <td className="p-4">
                        <div className="font-medium text-gray-800">{note.title}</div>
                        <div className="text-xs text-gray-500">{note.description}</div>
                      </td>
                      <td className="p-4 text-gray-600">{note.classId?.name}</td>
                      <td className="p-4 text-gray-600">{note.subjectId?.name}</td>
                      <td className="p-4 text-gray-600">{note.chapterName}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <a
                            href={note.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                            title="Download/View"
                          >
                            <Download size={18} />
                          </a>
                          <button
                            onClick={() => handleDelete(note._id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                            title="Delete"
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
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes fade-in-stagger {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-scale-in { animation: scale-in 0.4s ease-out forwards; }
        .animate-fade-in-stagger { animation: fade-in-stagger 0.5s ease-out forwards; opacity: 0; }
        .animate-bounce-slow { animation: bounce-slow 2s ease-in-out infinite; }
        .hover\\:scale-102:hover { transform: scale(1.02); }
      `}</style>
    </div>
  );
};

export default NotesPage;
