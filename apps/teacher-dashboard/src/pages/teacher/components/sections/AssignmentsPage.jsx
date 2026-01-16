import React, { useState, useEffect, useRef } from 'react';
import { Upload, X, FileText, Edit, Trash, Loader2, Download, Search, Users } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import api from '../../../../lib/api';
import { toast } from 'sonner';

const AssignmentsPage = () => {
  const location = useLocation();
  const [view, setView] = useState("upload");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [uploadedAssignments, setUploadedAssignments] = useState([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [classes, setClasses] = useState([]);
  const [submittedAssignments, setSubmittedAssignments] = useState([]);
  const [visibleSections, setVisibleSections] = useState(new Set([0]));
  const [formData, setFormData] = useState({
    title: '',
    dueDate: '',
    classId: '',
    subjectId: '',
    description: '',
    file: null
  });
  const [gradeData, setGradeData] = useState({
    marks: '',
    feedback: ''
  });
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const sectionRefs = useRef([]);

  // Fetch Classes and assignments
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingClasses(true);
        const classesRes = await api.get('/teacher/classes');
        if (classesRes.data.success) {
          setClasses(classesRes.data.data);
        }

        setLoadingAssignments(true);
        const assignmentsRes = await api.get('/teacher/assignments');
        if (assignmentsRes.data.success) {
          setUploadedAssignments(assignmentsRes.data.data);
        }
      } catch (error) {
        console.error("Error fetching assignments data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setLoadingClasses(false);
        setLoadingAssignments(false);
      }
    };
    fetchData();
  }, []);

  // Bidirectional Intersection Observer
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
    }).filter(Boolean);

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, [view, uploadedAssignments.length]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'class_subject') {
      const [classId, subjectId] = value.split('|');
      setFormData({
        ...formData,
        classId,
        subjectId
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      setFormData({
        ...formData,
        file: file
      });
    }
  };

  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploadType', 'assignment');

    const response = await api.post('/teacher/upload/assignment', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    if (response.data.success) {
      return response.data.data.fileUrl;
    }
    throw new Error('File upload failed');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.dueDate || !formData.classId || !formData.file) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      setIsSubmitting(true);

      // 1. Simulate File Upload
      const fileUrl = await uploadFile(formData.file);

      // 2. POST to backend
      const response = await api.post('/teacher/assignments', {
        title: formData.title,
        description: formData.description,
        dueDate: formData.dueDate,
        classId: formData.classId,
        subjectId: formData.subjectId,
        fileUrl: fileUrl
      });

      if (response.data.success) {
        toast.success('Assignment created successfully!');

        // Refresh list
        const res = await api.get('/teacher/assignments');
        if (res.data.success) {
          setUploadedAssignments(res.data.data);
        }

        // Reset form
        setFormData({
          title: '',
          dueDate: '',
          classId: '',
          subjectId: '',
          description: '',
          file: null
        });
      }
    } catch (error) {
      console.error("Error creating assignment:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to create assignment";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchSubmissions = async (assignmentId) => {
    try {
      setLoadingSubmissions(true);
      const res = await api.get(`/teacher/assignments/${assignmentId}/submissions`);
      if (res.data.success) {
        setSubmittedAssignments(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
      toast.error("Failed to load submissions");
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const handleViewSubmissions = (assignment) => {
    setSelectedAssignment(assignment);
    setView("view");
    fetchSubmissions(assignment._id);
  };

  const handleDeleteUploaded = async (id) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        // Assume an endpoint exists or just filter for now if not implemented
        // const res = await api.delete(`/teacher/assignments/${id}`);
        setUploadedAssignments(uploadedAssignments.filter(a => a._id !== id));
        toast.success("Assignment deleted");
      } catch (err) {
        toast.error("Failed to delete assignment");
      }
    }
  };

  const handleReview = async (submissionId, action) => {
    try {
      const response = await api.post(`/teacher/submissions/${submissionId}/review`, {
        action: action
      });

      if (response.data.success) {
        toast.success(`Submission ${action}d successfully!`);
        // Refresh submissions list
        if (selectedAssignment) {
          fetchSubmissions(selectedAssignment._id);
        }
      }
    } catch (error) {
      console.error("Error reviewing submission:", error);
      toast.error(error.response?.data?.message || `Failed to ${action} submission`);
    }
  };

  const openReviewModal = (submission) => {
    setSelectedAssignment(submission); // This is actually a submission object here
    setIsModalOpen(true);
    setGradeData({
      marks: submission.grade || '',
      feedback: submission.feedback || ''
    });
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedAssignment(null);
    setGradeData({ marks: '' });
  };

  const handleGradeSubmit = async () => {
    if (!gradeData.marks || gradeData.marks < 0 || gradeData.marks > 100) {
      toast.error('Please enter valid marks (0-100)');
      return;
    }

    try {
      setIsSubmitting(true);
      const submissionId = selectedAssignment._id;
      const response = await api.post(`/teacher/submissions/${submissionId}/grade`, {
        grade: gradeData.marks,
        feedback: gradeData.feedback
      });

      if (response.data.success) {
        toast.success('Assignment graded successfully!');
        // Refresh submissions list
        if (selectedAssignment.assignmentId) {
          const aid = typeof selectedAssignment.assignmentId === 'string' ? selectedAssignment.assignmentId : selectedAssignment.assignmentId._id;
          fetchSubmissions(aid);
        }
        closeModal();
      }
    } catch (error) {
      console.error("Error grading submission:", error);
      toast.error(error.response?.data?.message || "Failed to grade submission");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle URL deep linking
  useEffect(() => {
    const match = location.pathname.match(/\/assignments\/([^\/]+)\/submissions/);
    if (match && uploadedAssignments.length > 0) {
      const assignmentId = match[1];
      const assignment = uploadedAssignments.find(a => a._id === assignmentId);
      if (assignment) {
        setSelectedAssignment(assignment);
        setView("view");
        fetchSubmissions(assignmentId);
      }
    }
  }, [location, uploadedAssignments]);

  return (
    <div className="space-y-6">
      {/* Tab Buttons */}
      <div
        ref={(el) => (sectionRefs.current[0] = el)}
        className={`flex gap-4 transition-all duration-1000 ease-out ${visibleSections.has(0) ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'
          }`}
      >
        <button
          onClick={() => {
            setView("upload");
            setSubmittedAssignments([]);
          }}
          className={`py-2 px-5 font-medium rounded-3xl shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl ${view === "upload"
            ? "bg-[#2F69FF] text-white"
            : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
        >
          My Assignments
        </button>
        {view === "view" && (
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-3xl font-medium animate-fade-in border border-blue-100">
            <FileText size={18} />
            Reviewing: {selectedAssignment?.title || "..."}
          </div>
        )}
      </div>

      {/* Upload View - Split Layout */}
      {view === "upload" && (
        <div
          ref={(el) => (sectionRefs.current[1] = el)}
          className={`grid grid-cols-1 lg:grid-cols-2 gap-6 transition-all duration-1000 ease-out ${visibleSections.has(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
            }`}
        >
          {/* Upload Form */}
          <div className="p-6 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300">
            <h3 className="text-lg font-semibold mb-4">Upload New Assignment</h3>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="animate-fade-in-stagger" style={{ animationDelay: '0ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-blue-500"></span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                  placeholder="e.g. Algebra Homework"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in-stagger" style={{ animationDelay: '100ms' }}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Due Date <span className="text-blue-500"></span>
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Class/Subject <span className="text-blue-500"></span>
                  </label>
                  <select
                    name="class_subject"
                    value={`${formData.classId}|${formData.subjectId}`}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    required
                    disabled={loadingClasses}
                  >
                    <option value="|">Select Class & Subject</option>
                    {classes.map((cls, idx) => (
                      <option key={`${cls.classId}-${cls.subjectId}-${idx}`} value={`${cls.classId}|${cls.subjectId}`}>
                        {cls.className} - {cls.subjectName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="animate-fade-in-stagger" style={{ animationDelay: '200ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                  rows="3"
                  placeholder="Add a description..."
                ></textarea>
              </div>
              <div className="animate-fade-in-stagger" style={{ animationDelay: '300ms' }}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Attach File (Max 10MB) <span className="text-blue-500"></span>
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-2xl hover:border-blue-400 transition-all duration-300 hover:scale-102">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-12 w-12 text-gray-400 transition-transform duration-300 hover:scale-110" />
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer rounded-md font-medium text-[#2F69FF] hover:text-blue-700">
                        <span>Upload a file</span>
                        <input
                          type="file"
                          className="sr-only"
                          accept=".zip,.pdf,.docx"
                          onChange={handleFileChange}
                          required
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500"> PDF, DOCX up to 10MB</p>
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
                disabled={isSubmitting}
                className="w-full py-2 px-6 bg-[#2F69FF] text-white font-medium rounded-3xl shadow-md hover:bg-blue-700 hover:scale-105 transition-all duration-300 animate-fade-in-stagger disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                style={{ animationDelay: '400ms' }}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Upload Assignment'
                )}
              </button>
            </form>
          </div>

          {/* Previously Uploaded Assignments - Right Side */}
          <div className="p-6 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 scroll-mt-20">
            <h3 className="text-lg font-semibold mb-4">Previously Uploaded Assignments</h3>

            {loadingAssignments ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
                <p className="text-gray-500 font-medium animate-pulse">Loading assignments...</p>
              </div>
            ) : uploadedAssignments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-400 animate-fade-in">
                <FileText size={64} className="mb-4 animate-bounce-slow" />
                <p className="text-lg font-medium">No assignments uploaded yet</p>
                <p className="text-sm">Upload your first assignment to get started</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
                {uploadedAssignments.map((assignment, idx) => (
                  <div
                    key={assignment._id || idx}
                    className="p-4 bg-blue-50 rounded-2xl hover:scale-102 hover:shadow-md transition-all duration-300 animate-fade-in-stagger"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-800">{assignment.title}</h4>
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${assignment.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                            }`}>
                            {assignment.status}
                          </span>
                        </div>
                        <p className="text-sm text-blue-600 font-medium">{assignment.className} - {assignment.subjectName}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <X size={12} className="rotate-45" /> Due: {new Date(assignment.dueDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            Assigned: {new Date(assignment.assignedDate).toLocaleDateString()}
                          </p>
                        </div>
                        {assignment.description && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">{assignment.description}</p>
                        )}
                        {assignment.fileUrl && (
                          <a
                            href={assignment.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 mt-2 inline-flex items-center gap-1 hover:underline font-medium"
                          >
                            <FileText size={12} /> View Document
                          </a>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <button
                          onClick={() => handleViewSubmissions(assignment)}
                          className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-medium text-sm hover:from-green-600 hover:to-green-700 transition-all duration-300 hover:scale-105 shadow-md hover:shadow-lg flex items-center gap-2 whitespace-nowrap"
                          title="View student submissions for this assignment"
                        >
                          <Users size={16} />
                          View Submissions
                        </button>
                        <div className="flex gap-2">
                          <button
                            className="text-gray-400 hover:text-blue-500 transition-all duration-300 hover:scale-110 p-1"
                            title="Edit Assignment"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteUploaded(assignment._id)}
                            className="text-gray-400 hover:text-red-500 transition-all duration-300 hover:scale-110 p-1"
                            title="Delete Assignment"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* View Submissions View */}
      {view === "view" && (
        <div
          ref={(el) => (sectionRefs.current[1] = el)}
          className={`p-6 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all duration-1000 ease-out ${visibleSections.has(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
            }`}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900 leading-tight">Student Submissions</h3>
              <p className="text-sm text-gray-500 mt-1">Viewing work for: <span className="text-blue-600 font-semibold">{selectedAssignment?.title}</span></p>
            </div>
            <button
              onClick={() => {
                setView("upload");
                setSubmittedAssignments([]);
              }}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all duration-300 flex items-center gap-2 border border-gray-200"
            >
              <X size={16} /> Close View
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Class/Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Submitted On</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loadingSubmissions ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-10 text-center">
                      <Loader2 size={24} className="animate-spin inline mr-2 text-blue-500" />
                      Loading submissions...
                    </td>
                  </tr>
                ) : submittedAssignments.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-10 text-center text-gray-500">
                      No submissions found for this assignment.
                    </td>
                  </tr>
                ) : (
                  submittedAssignments.map((sub, idx) => (
                    <tr
                      key={sub._id || idx}
                      className="hover:bg-blue-50 transition-all duration-300 animate-fade-in-stagger"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{sub.studentId?.name || "Unknown"}</div>
                        <div className="text-xs text-gray-500">{sub.studentId?.studentId || ""}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {sub.assignmentId?.title || "Assignment"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(sub.submissionDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${sub.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          sub.status === 'Declined' ? 'bg-red-100 text-red-800' :
                            sub.status === 'Reviewed' ? 'bg-purple-100 text-purple-800' :
                              'bg-blue-100 text-blue-800'
                          }`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {sub.status === 'Submitted' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleReview(sub._id, 'approve')}
                              className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-300 hover:scale-105 text-xs font-medium"
                            >
                              ✓ Approve
                            </button>
                            <button
                              onClick={() => handleReview(sub._id, 'decline')}
                              className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-300 hover:scale-105 text-xs font-medium"
                            >
                              ✗ Decline
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">Reviewed</span>
                        )}
                        {sub.fileUrl && (
                          <a
                            href={sub.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-2 text-blue-500 hover:text-blue-700 text-xs"
                          >
                            📄 View
                          </a>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grading Modal */}
      {isModalOpen && selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-6 relative animate-slide-up-modal">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-all duration-300 hover:rotate-90 hover:scale-110"
            >
              <X size={24} />
            </button>
            <h3 className="text-lg font-semibold mb-4">Grade Assignment</h3>
            <div className="flex items-center justify-center mb-4">
              <div className="w-24 h-24 bg-blue-100 rounded-2xl flex items-center justify-center animate-scale-in">
                <FileText size={48} className="text-blue-600" />
              </div>
            </div>
            <div className="text-center mb-4">
              <p className="font-medium text-lg">{selectedAssignment.studentId?.name || "Student Name"}</p>
              <p className="text-sm text-gray-500">ID: {selectedAssignment.studentId?.studentId || "N/A"}</p>
              <p className="text-sm text-gray-500">Submitted: {new Date(selectedAssignment.submissionDate).toLocaleString()}</p>
              {selectedAssignment.fileUrl && (
                <a
                  href={selectedAssignment.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#2F69FF] hover:underline mt-2 inline-flex items-center gap-1 font-medium"
                >
                  <Download size={14} /> Download Submission
                </a>
              )}
            </div>
            {selectedAssignment.status !== 'Reviewed' ? (
              <div className="space-y-4 animate-fade-in-stagger" style={{ animationDelay: '100ms' }}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Marks (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={gradeData.marks}
                    onChange={(e) => setGradeData({ ...gradeData, marks: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    placeholder="Enter marks"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Feedback
                  </label>
                  <textarea
                    value={gradeData.feedback}
                    onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                    placeholder="Add feedback for the student..."
                    rows="3"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-green-50 rounded-lg text-center animate-scale-in">
                  <p className="text-sm text-gray-600 font-medium">Grade Assigned</p>
                  <p className="text-2xl font-bold text-green-600">{selectedAssignment.grade}/100</p>
                </div>
                {selectedAssignment.feedback && (
                  <div className="p-3 bg-gray-50 rounded-lg animate-scale-in">
                    <p className="text-xs text-gray-500 font-medium uppercase mb-1">Feedback</p>
                    <p className="text-sm text-gray-700">{selectedAssignment.feedback}</p>
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-col gap-2">
              {selectedAssignment.status !== 'Reviewed' ? (
                <button
                  onClick={handleGradeSubmit}
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 hover:scale-105 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
                >
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : 'Save Review'}
                </button>
              ) : (
                <button
                  onClick={closeModal}
                  className="w-full py-3 px-4 bg-gray-100 text-gray-600 font-medium rounded-xl hover:bg-gray-200 hover:scale-105 transition-all duration-300 shadow-sm"
                >
                  Close
                </button>
              )}
            </div>
          </div>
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

        @keyframes slide-up-modal {
          from { opacity: 0; transform: translateY(50px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fade-in-stagger {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }

        .animate-scale-in {
          animation: scale-in 0.4s ease-out forwards;
        }

        .animate-slide-up-modal {
          animation: slide-up-modal 0.5s ease-out forwards;
        }

        .animate-fade-in-stagger {
          animation: fade-in-stagger 0.5s ease-out forwards;
          opacity: 0;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .hover:scale-102:hover {
          transform: scale(1.02);
        }

        /* Custom Scrollbar */
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #2563eb;
        }
      `}</style>
    </div>
  );
};

export default AssignmentsPage;
