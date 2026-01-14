import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Plus, Edit, Trash, Users, FileText, Clock, TrendingUp, X, Calendar, Award, CheckCircle, Target, Loader2 } from 'lucide-react';
import api from '../../../../lib/api';

const SubjectPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [visibleSections, setVisibleSections] = useState(new Set([0])); // Header always visible
  const [newSubject, setNewSubject] = useState({
    name: '',
    grade: '',
    students: 0,
    topics: 0
  });

  const sectionRefs = useRef([]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setLoading(true);
        const response = await api.get('/teacher/subjects');
        if (response.data.success) {
          // Format the data to match the UI expectations if needed
          const formattedData = response.data.data.map((item, index) => ({
            id: item.subjectId,
            name: item.subjectName || 'N/A',
            grade: item.className || 'N/A',
            students: item.totalStudents || 0,
            topics: 0,
            nextClass: "Schedule Pending",
            completion: 0,
            color: "bg-blue-100 text-blue-800",
            description: `Curriculum for ${item.subjectName || 'N/A'} in ${item.className || 'N/A'}`,
            syllabus: [
              { topic: "Module 1: Introduction", completed: true, duration: "2 weeks" },
              { topic: "Module 2: Advanced Concepts", completed: false, duration: "3 weeks" }
            ],
            recentTests: [],
            assignments: [],
            topStudents: []
          }));
          setSubjects(formattedData);
        }
      } catch (error) {
        console.error("Error fetching subjects:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSubjects();
  }, []);

  // Bidirectional Intersection Observer for scroll animations
  useEffect(() => {
    const observerOptions = {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    const observers = sectionRefs.current.map((ref, index) => {
      const observer = new IntersectionObserver(entryCallback(index), observerOptions);
      if (ref) observer.observe(ref);
      return observer;
    });

    function entryCallback(index) {
      return (entries) => {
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
      };
    }

    return () => observers.forEach((observer) => observer.disconnect());
  }, [subjects.length]);

  const handleAddSubject = (e) => {
    e.preventDefault();
    // In a real app, this would be an API call
    const subject = {
      id: Date.now(),
      ...newSubject,
      nextClass: "Not scheduled",
      completion: 0,
      color: "bg-blue-100 text-blue-800",
      description: "No description provided",
      syllabus: [],
      recentTests: [],
      assignments: [],
      topStudents: []
    };
    setSubjects([...subjects, subject]);
    setIsAddModalOpen(false);
    setNewSubject({ name: '', grade: '', students: 0, topics: 0 });
  };

  const handleDeleteSubject = (id) => {
    if (window.confirm('Are you sure you want to delete this subject?')) {
      setSubjects(subjects.filter(s => s.id !== id));
    }
  };

  const handleViewDetails = (subject) => {
    setSelectedSubject(subject);
    setIsDetailsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        <p className="text-gray-500 font-medium animate-pulse">Loading subjects...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        ref={(el) => (sectionRefs.current[0] = el)}
        className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all duration-1000 ease-out ${visibleSections.has(0) ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'
          }`}
      >
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Subjects</h2>
          <p className="text-gray-600">Manage your teaching subjects and curriculum</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div
        ref={(el) => (sectionRefs.current[1] = el)}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {[
          { icon: BookOpen, label: "Total Subjects", value: subjects?.length || 0 },
          { icon: Users, label: "Total Students", value: subjects?.reduce((sum, s) => sum + (s.students || 0), 0) || 0 },
          { icon: FileText, label: "Total Topics", value: subjects?.reduce((sum, s) => sum + (s.topics || 0), 0) || 0 },
          { icon: TrendingUp, label: "Avg Completion", value: subjects?.length > 0 ? `${Math.round(subjects.reduce((sum, s) => sum + (s.completion || 0), 0) / subjects.length)}%` : '0%' }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className={`p-5 bg-white rounded-3xl shadow-sm hover:shadow-xl hover:scale-105 transition-all duration-700 ease-out ${visibleSections.has(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
              style={{ transitionDelay: visibleSections.has(1) ? `${idx * 100}ms` : `${(3 - idx) * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 uppercase">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <div className="p-3 rounded-full bg-blue-100">
                  <Icon className="text-blue-500" size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Subjects Grid */}
      <div
        ref={(el) => (sectionRefs.current[2] = el)}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {subjects.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-3 py-10 text-center">
            <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No subjects found for your profile.</p>
          </div>
        ) : subjects.map((subject, idx) => (
          <div
            key={subject.id}
            className={`p-6 bg-white rounded-3xl shadow-sm hover:shadow-2xl hover:scale-105 hover:-translate-y-2 transition-all duration-700 ease-out group ${visibleSections.has(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
              }`}
            style={{ transitionDelay: visibleSections.has(2) ? `${idx * 100}ms` : `${Math.max(0, (subjects.length - 1 - idx) * 80)}ms` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`px-3 py-1 rounded-full ${subject.color} font-medium text-sm transition-all duration-300 group-hover:scale-110`}>
                {subject.grade}
              </div>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors duration-300">{subject.name}</h3>

            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between text-sm transform transition-transform duration-300 group-hover:translate-x-1">
                <span className="text-gray-600 flex items-center gap-2">
                  <Users size={16} className="group-hover:text-blue-500 transition-colors" />
                  Students
                </span>
                <span className="font-semibold text-gray-800">{subject.students}</span>
              </div>
              <div className="flex items-center justify-between text-sm transform transition-transform duration-300 group-hover:translate-x-1">
                <span className="text-gray-600 flex items-center gap-2">
                  <Clock size={16} className="group-hover:text-blue-500 transition-colors" />
                  Status
                </span>
                <span className="font-semibold text-gray-800">{subject.nextClass}</span>
              </div>
            </div>

            {/* Progress Bar with animation */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-gray-600">Curriculum Progress</span>
                <span className="font-semibold text-gray-800">{subject.completion}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#2F69FF] h-2 rounded-full transition-all duration-1000 ease-out group-hover:bg-blue-600"
                  style={{ width: visibleSections.has(2) ? `${subject.completion}%` : '0%' }}
                ></div>
              </div>
            </div>

            <button
              onClick={() => handleViewDetails(subject)}
              className="w-full py-2 px-4 bg-blue-50 text-[#2F69FF] font-medium rounded-3xl hover:bg-blue-600 hover:text-white transition-all duration-300 hover:shadow-lg"
            >
              View Details
            </button>
          </div>
        ))}
      </div>

      {/* Subject Details Modal */}
      {isDetailsModalOpen && selectedSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto animate-fade-in">
          <div className="relative top-10 bg-white rounded-3xl shadow-xl w-full max-w-4xl my-8 animate-slide-up-modal">
            {/* Modal Header */}
            <div className="bg-blue-600 text-white p-6 rounded-t-3xl relative">
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="absolute top-6 right-4 text-white hover:bg-white/20 rounded-full p-2 transition-all duration-300 hover:rotate-90 hover:scale-110"
              >
                <X size={24} />
              </button>
              <h2 className="text-2xl font-bold mb-2 text-white/90">{selectedSubject.name}</h2>
              <p className="text-white/90">{selectedSubject.grade} • {selectedSubject.students} Students</p>
              <p className="text-sm text-white/80 mt-2">{selectedSubject.description}</p>
            </div>

            {/* Modal Content */}
            <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Topics", value: selectedSubject.topics },
                  { label: "Completion", value: `${selectedSubject.completion}%` },
                  { label: "Students", value: selectedSubject.students }
                ].map((stat, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-blue-50 rounded-2xl text-center animate-fade-in-stagger"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold text-blue-600">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Target size={20} className="text-blue-600" />
                    Syllabus Overview
                  </h3>
                  <div className="space-y-2">
                    {selectedSubject.syllabus.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-blue-50 border border-blue-100 animate-fade-in-stagger"
                        style={{ animationDelay: `${idx * 80}ms` }}
                      >
                        <div className="flex items-start gap-2">
                          <CheckCircle size={18} className={item.completed ? 'text-blue-600' : 'text-gray-300'} />
                          <div>
                            <p className="font-medium text-gray-800">{item.topic}</p>
                            <p className="text-xs text-gray-500">{item.duration}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200">
              <button
                onClick={() => setIsDetailsModalOpen(false)}
                className="w-full py-2 px-4 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-all duration-300"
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

export default SubjectPage;
