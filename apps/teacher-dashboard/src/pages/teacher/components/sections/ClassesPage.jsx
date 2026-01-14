// Classes Page component 
import React, { useState, useEffect, useRef } from 'react';
import { Users, CheckCircle, AlertCircle, BookOpen, TrendingUp, Calendar, Award, Clock, FileText, X, Mail, Phone, MapPin, GraduationCap, Loader2 } from 'lucide-react';
import api from '../../../../lib/api';
import { toast } from 'sonner';

const ClassesPage = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [activeTab, setActiveTab] = useState('students');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [visibleSections, setVisibleSections] = useState(new Set([0]));

  const sectionRefs = useRef([]);

  // Fetch Classes
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        setLoadingClasses(true);
        const response = await api.get('/teacher/classes');
        if (response.data.success) {
          setClasses(response.data.data);
          if (response.data.data.length > 0) {
            setSelectedClass(response.data.data[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching classes:", error);
        // toast.error("Failed to load classes");
      } finally {
        setLoadingClasses(false);
      }
    };
    fetchClasses();
  }, []);

  // Fetch Students when selectedClass changes
  useEffect(() => {
    if (selectedClass) {
      const fetchStudents = async () => {
        try {
          setLoadingStudents(true);
          const response = await api.get(`/teacher/classes/${selectedClass.classId}/students`);
          if (response.data.success) {
            setStudents(response.data.data);
          }
        } catch (error) {
          console.error("Error fetching students:", error);
          // toast.error("Failed to load students");
        } finally {
          setLoadingStudents(false);
        }
      };
      fetchStudents();
    }
  }, [selectedClass]);

  // Bidirectional Intersection Observer
  useEffect(() => {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    const observers = sectionRefs.current.map((ref, index) => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setTimeout(() => {
                setVisibleSections((prev) => new Set([...prev, index]));
              }, 50);
            } else {
              if (index !== 0) {
                setVisibleSections((prev) => {
                  const newSet = new Set(prev);
                  newSet.delete(index);
                  return newSet;
                });
              }
            }
          });
        },
        observerOptions
      );

      if (ref) observer.observe(ref);
      return observer;
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, [classes.length]);

  // Mock student detailed data for the profile modal
  const getStudentDetails = (student) => ({
    ...student,
    phone: 'N/A',
    address: 'N/A',
    parentName: 'N/A',
    parentEmail: 'N/A',
    parentPhone: 'N/A',
    enrollmentDate: 'N/A',
    grade: selectedClass?.className || 'N/A',
    rollNumber: student.rollNumber || 'N/A',
    subjects: student.subjects || [],
    attendance: {
      present: 0,
      absent: 0,
      total: 0,
      percentage: 0
    },
    grades: [
      { subject: 'Mathematics', score: 92, grade: 'A' },
      { subject: 'Physics', score: 88, grade: 'B+' },
      { subject: 'Chemistry', score: 95, grade: 'A+' },
      { subject: 'Biology', score: 90, grade: 'A' },
      { subject: 'English', score: 87, grade: 'B+' }
    ],
    recentActivities: [
      { activity: 'Submitted Assignment', date: 'Yesterday' },
      { activity: 'Completed Quiz', date: '2 days ago' }
    ]
  });

  const handleViewProfile = (student) => {
    setSelectedStudent(getStudentDetails(student));
    setIsProfileModalOpen(true);
  };

  if (loadingClasses) {
    return (
      <div className="flex h-[60vh] items-center justify-center flex-col gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <p className="text-gray-500 animate-pulse text-lg font-medium">Loading your classes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <div
        ref={(el) => (sectionRefs.current[0] = el)}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {[
          { icon: BookOpen, label: 'Total Classes', value: classes?.length || 0 },
          { icon: Users, label: 'Total Students', value: classes?.reduce((sum, cls) => sum + (cls.totalStudents || 0), 0) || 0 },
          { icon: TrendingUp, label: 'Avg. Attendance', value: '0%' },
          { icon: FileText, label: 'Active Assignments', value: 0 }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`p-5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl shadow-lg text-white hover:scale-105 hover:shadow-2xl transition-all duration-700 ease-out ${visibleSections.has(0) ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'
                }`}
              style={{ transitionDelay: visibleSections.has(0) ? `${idx * 100}ms` : `${(3 - idx) * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className="p-3 bg-white/20 rounded-2xl">
                  <Icon size={28} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Class Cards Grid */}
      <div
        ref={(el) => (sectionRefs.current[1] = el)}
        className={`p-6 bg-white rounded-3xl shadow-sm transition-all duration-1000 ease-out ${visibleSections.has(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
          }`}
      >
        <h3 className="text-xl font-semibold mb-5">My Classes</h3>
        {classes.length === 0 ? (
          <div className="text-center py-10">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No classes assigned yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {classes.map((cls, idx) => (
              <div
                key={cls.classId}
                onClick={() => setSelectedClass(cls)}
                className={`p-5 rounded-2xl shadow-sm cursor-pointer transition-all duration-700 ease-out hover:shadow-xl hover:scale-105 hover:-translate-y-2 ${selectedClass?.classId === cls.classId
                  ? 'bg-blue-50 border-2 border-blue-500'
                  : 'bg-gray-50 border-2 border-transparent hover:border-blue-200'
                  } ${visibleSections.has(1) ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-20'}`}
                style={{ transitionDelay: visibleSections.has(1) ? `${idx * 100}ms` : `${Math.max(0, (classes.length - 1 - idx) * 80)}ms` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg text-gray-800">{cls.className || 'N/A'}</h4>
                    <p className="text-sm text-gray-500 mt-1">{cls.subjectName || 'N/A'}</p>
                    <p className="text-xs text-blue-600 mt-1 font-medium">{(cls.totalStudents || 0)} Students</p>
                  </div>
                  <div className={`p-2 rounded-full transition-all duration-300 ${selectedClass?.classId === cls.classId ? 'bg-blue-500 rotate-12 scale-110' : 'bg-blue-200'
                    }`}>
                    <BookOpen size={20} className={selectedClass?.classId === cls.classId ? 'text-white' : 'text-blue-600'} />
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-blue-500" />
                    <span className="text-sm text-gray-600">0% Attendance</span>
                  </div>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                    View Students
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Class Details */}
      {selectedClass && (
        <div
          ref={(el) => (sectionRefs.current[2] = el)}
          className={`p-6 bg-white rounded-3xl shadow-sm transition-all duration-1000 ease-out ${visibleSections.has(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
            }`}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-800">{selectedClass.className || 'N/A'}</h3>
              <p className="text-gray-500 mt-1">{selectedClass.subjectName || 'N/A'} • {selectedClass.totalStudents || 0} Students enrolled</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-gray-200">
            {[
              { id: 'students', icon: Users, label: 'Students' },
              { id: 'attendance', icon: Calendar, label: 'Attendance' },
              { id: 'performance', icon: Award, label: 'Performance' }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3 font-medium rounded-t-lg transition-all duration-300 ${activeTab === tab.id
                    ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600 scale-105'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                    }`}
                >
                  <Icon size={18} className="inline mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Students Tab */}
          {activeTab === 'students' && (
            <div className="overflow-x-auto min-h-[300px]">
              {loadingStudents ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                  <p className="text-sm text-gray-500">Fetching students...</p>
                </div>
              ) : students.length === 0 ? (
                <div className="text-center py-20">
                  <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400 font-medium">No students found in this class.</p>
                </div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200 animate-fade-in">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map((student, idx) => (
                      <tr
                        key={student._id}
                        className="hover:bg-blue-50 transition-all duration-300 animate-fade-in-stagger"
                        style={{ animationDelay: `${idx * 30}ms` }}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center hover:scale-110 transition-transform duration-300">
                              <span className="text-blue-600 font-semibold uppercase">
                                {student.name ? student.name.split(' ').map(n => n[0]).join('').slice(0, 2) : '?'}
                              </span>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{student.name}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => handleViewProfile(student)}
                            className="text-blue-600 hover:text-blue-800 font-medium hover:scale-110 transition-all duration-300"
                          >
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Attendance Tab (Placeholder for now as per instructions) */}
          {activeTab === 'attendance' && (
            <div className="p-10 text-center animate-fade-in">
              <Calendar className="w-12 h-12 text-blue-200 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-800">Attendance Marking</h4>
              <p className="text-gray-500 max-w-sm mx-auto mt-2">Attendance features are coming soon. You'll be able to mark attendance and view history here.</p>
            </div>
          )}

          {/* Performance Tab (Placeholder for now) */}
          {activeTab === 'performance' && (
            <div className="p-10 text-center animate-fade-in">
              <Award className="w-12 h-12 text-blue-200 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-800">Performance Reports</h4>
              <p className="text-gray-500 max-w-sm mx-auto mt-2">Academic performance tracking and student analytics will be available here shortly.</p>
            </div>
          )}
        </div>
      )}

      {/* Student Profile Modal */}
      {isProfileModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-4xl my-8 animate-slide-up-modal">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-3xl relative">
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full p-2 transition-all duration-300 hover:rotate-90 hover:scale-110"
              >
                <X size={24} />
              </button>
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/30 animate-scale-in">
                  <span className="text-3xl font-bold uppercase">
                    {selectedStudent.name ? selectedStudent.name.split(' ').map(n => n[0]).join('').slice(0, 2) : '?'}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{selectedStudent.name}</h2>
                  <p className="text-blue-100">{selectedStudent.rollNumber} • {selectedStudent.grade}</p>
                  <p className="text-sm text-blue-100 mt-1">Enrolled: {selectedStudent.enrollmentDate}</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Contact Info */}
                <div className="space-y-4">
                  <div className="p-5 bg-blue-50 rounded-2xl hover:scale-105 transition-all duration-300 animate-fade-in-stagger" style={{ animationDelay: '0ms' }}>
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <Users size={20} className="text-blue-600" />
                      Contact Information
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Mail size={18} className="text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Email</p>
                          <p className="text-sm font-medium text-gray-800">{selectedStudent.email}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone size={18} className="text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Phone</p>
                          <p className="text-sm font-medium text-gray-800">{selectedStudent.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin size={18} className="text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Address</p>
                          <p className="text-sm font-medium text-gray-800">{selectedStudent.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 bg-orange-50 rounded-2xl animate-fade-in-stagger" style={{ animationDelay: '100ms' }}>
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <GraduationCap size={20} className="text-orange-600" />
                      Attendance
                    </h3>
                    <div className="text-center mb-3">
                      <p className="text-4xl font-bold text-orange-600">{selectedStudent.attendance.percentage}%</p>
                      <p className="text-sm text-gray-600">Track Record</p>
                    </div>
                    <p className="text-xs text-gray-500 text-center">Consistent attendance helps in better academic performance.</p>
                  </div>
                </div>

                {/* Right Column - Academic View */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100">
                    <h3 className="font-semibold text-lg mb-4 text-blue-800">Learning Path</h3>
                    <p className="text-sm text-gray-600 mb-4">Student is currently enrolled in your {selectedClass?.className} ({selectedClass?.subjectName}) class.</p>

                    <div className="space-y-3">
                      <div className="p-4 bg-white rounded-xl shadow-sm">
                        <p className="font-medium text-gray-800">Performance Status</p>
                        <p className="text-xs text-gray-500 mt-1">Student shows active participation in discussions and timely submission of tasks.</p>
                      </div>
                      <div className="p-4 bg-white rounded-xl shadow-sm">
                        <p className="font-medium text-gray-800">Recent Milestone</p>
                        <p className="text-xs text-gray-500 mt-1">Completed the latest assessment with positive feedback.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => setIsProfileModalOpen(false)}
                className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 hover:scale-105 transition-all duration-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scale-in { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }
        @keyframes slide-up-modal { from { opacity: 0; transform: translateY(50px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fade-in-stagger { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-scale-in { animation: scale-in 0.4s ease-out forwards; }
        .animate-slide-up-modal { animation: slide-up-modal 0.5s ease-out forwards; }
        .animate-fade-in-stagger { animation: fade-in-stagger 0.5s ease-out forwards; opacity: 0; }
        .custom-scrollbar::-webkit-scrollbar { width: 2px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #2563eb; }
      `}</style>
    </div>
  );
};

export default ClassesPage;
