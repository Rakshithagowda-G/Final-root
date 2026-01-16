import React, { useState } from 'react';
import NotesManagement from './admin/NotesManagement';
import ExamManagement from './admin/ExamManagement';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const [activeView, setActiveView] = useState('overview');
  const { logout } = useAuth();

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to logout?")) {
      await logout();
      // AuthContext handles redirect via state change in App.jsx
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return (
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Overview</h2>
            <p className="text-gray-600">
              Welcome to the Admin Dashboard. Select an option from the menu to get started.
            </p>
          </div>
        );
      case 'notes':
        return <NotesManagement />;
      case 'exams':
        return <ExamManagement />;
      default:
        return <div className="p-6">Feature coming soon...</div>;
    }
  };

  const MenuItem = ({ id, label, active }) => (
    <li
      onClick={() => setActiveView(id)}
      className={`px-4 py-3 rounded-lg cursor-pointer transition-colors ${active
        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
        : 'hover:bg-gray-100 text-gray-700'
        }`}
    >
      {label}
    </li>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium border border-transparent focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        {activeView === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-gray-500 text-sm font-medium mb-2">Total Teachers</h3>
              <p className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                25
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-gray-500 text-sm font-medium mb-2">Total Students</h3>
              <p className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                450
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-gray-500 text-sm font-medium mb-2">Total Classes</h3>
              <p className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                18
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-gray-500 text-sm font-medium mb-2">Pending Approvals</h3>
              <p className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                8
              </p>
            </div>
          </div>
        )}

        {/* Menu and Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Admin Menu</h3>
              <ul className="space-y-2">
                <MenuItem id="overview" label="Overview" active={activeView === 'overview'} />
                <MenuItem id="teachers" label="Manage Teachers" active={activeView === 'teachers'} />
                <MenuItem id="students" label="Manage Students" active={activeView === 'students'} />
                <MenuItem id="classes" label="Manage Classes" active={activeView === 'classes'} />
                <MenuItem id="exams" label="Exam Schedule" active={activeView === 'exams'} />
                <MenuItem id="notes" label="Notes Library" active={activeView === 'notes'} />
                <MenuItem id="reports" label="View Reports" active={activeView === 'reports'} />
                <MenuItem id="settings" label="Settings" active={activeView === 'settings'} />
              </ul>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}
