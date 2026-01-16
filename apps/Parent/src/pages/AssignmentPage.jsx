import React, { useState, useEffect } from 'react';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import { Clock, Check, Download, AlertCircle } from 'lucide-react';
import ParentService from '../services/ParentService';

const AssignmentPage = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await ParentService.getAssignments();
        if (response.success) {
          setAssignments(response.assignments);
        }
      } catch (error) {
        console.error("Failed to fetch assignments", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  // Helper to format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  // Helper to determine status icon
  const getStatusIcon = (status) => {
    if (status === 'Submitted' || status === 'Graded') return Check;
    if (status === 'Overdue') return AlertCircle;
    return Clock; // Pending
  };

  return (
    <PageWithSidebar>
      <div className="flex flex-1 min-w-0 h-full p-2 sm:p-3 md:p-4 lg:p-6">
        <div className="w-full h-full bg-slate-100 rounded-xl shadow-lg flex flex-col overflow-hidden relative">
          <DashboardNavbar />
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-0 relative scrollbar-hide">
            <div className="flex justify-center items-start min-h-full py-0">
              <div className="w-full md:w-[99%] max-w-[1600px] mx-auto rounded-none md:rounded-3xl p-4 sm:p-6 md:p-8 lg:p-12 overflow-hidden min-h-[600px] md:-mt-4">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6 ml-0 sm:ml-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
                  Assignments (View Only)
                </h1>

                {loading ? (
                  <div className="text-center py-10">Loading assignments...</div>
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-hidden rounded-3xl">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-[#000]">
                            <th className="px-6 py-5 text-left text-sm font-semibold text-white">#</th>
                            <th className="px-6 py-5 text-left text-sm font-semibold text-white">Task</th>
                            <th className="px-6 py-5 text-left text-sm font-semibold text-white">Subject</th>
                            <th className="px-6 py-5 text-left text-sm font-semibold text-white">Due Date</th>
                            <th className="px-6 py-5 text-left text-sm font-semibold text-white">Status</th>
                            <th className="px-6 py-5 text-left text-sm font-semibold text-white">Student</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assignments.length === 0 ? (
                            <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No assignments found.</td></tr>
                          ) : (
                            assignments.map((assignment, index) => {
                              const StatusIcon = getStatusIcon(assignment.status);
                              const isLast = index === assignments.length - 1;
                              return (
                                <tr key={assignment._id || index} className={`bg-white hover:bg-gray-50 transition-colors ${!isLast ? 'border-b border-gray-200' : ''}`}>
                                  <td className="px-6 py-5 whitespace-nowrap">
                                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
                                      <span className="text-white text-base font-semibold">{index + 1}</span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-5"><span className="text-base font-medium text-gray-900">{assignment.title}</span></td>
                                  <td className="px-6 py-5"><span className="text-sm text-gray-600">{assignment.subjectId || 'General'}</span></td>
                                  <td className="px-6 py-5"><span className="text-sm text-gray-600">{formatDate(assignment.dueDate)}</span></td>
                                  <td className="px-6 py-5 whitespace-nowrap">
                                    <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium ${assignment.status === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                                      <StatusIcon className="w-4 h-4" />
                                      {assignment.status || 'Pending'}
                                    </span>
                                  </td>
                                  <td className="px-6 py-5"><span className="text-sm font-semibold text-gray-800">{assignment.studentName}</span></td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile View */}
                    <div className="md:hidden flex flex-col gap-3">
                      {assignments.map((assignment, index) => (
                        <div key={assignment._id || index} className="bg-white rounded-2xl p-4 shadow-sm">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-1 rounded">{assignment.studentName}</span>
                            <span className="text-xs text-gray-500">{formatDate(assignment.dueDate)}</span>
                          </div>
                          <h3 className="text-base font-medium text-gray-900 mb-2">{assignment.title}</h3>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">{assignment.subjectId}</span>
                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${assignment.status === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                              {assignment.status || 'Pending'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWithSidebar>
  );
};

export default AssignmentPage;

