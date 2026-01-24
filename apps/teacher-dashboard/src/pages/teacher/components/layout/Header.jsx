// Header component 
import React, { useState, useEffect } from 'react';
import { Menu, Bell, Settings, X, User, Lock, Palette, Globe, LogOut, Mail, Phone, MapPin, Calendar, Edit2, Check } from 'lucide-react';
import { MOCK_USER } from '../../data/mockData';
import api from '../../../../lib/api';
import { useAuth } from '../../../../context/AuthContext';
import { toast } from 'sonner';

const Header = ({ toggleSidebar, currentPage }) => {
  const { logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [stats, setStats] = useState({ unreadMessages: 0 });

  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklyReports: true,
    darkMode: false,
    language: 'English',
    timezone: 'IST (UTC+5:30)'
  });

  const [profileData, setProfileData] = useState({
    name: 'Teacher',
    email: 'loading...',
    phone: '',
    address: '',
    joinDate: '',
    employeeId: '',
    department: '',
    subjects: [],
    qualification: '',
    experience: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/teacher/profile');
        if (response.data.success) {
          const data = response.data.data;
          setProfileData({
            name: data.name,
            email: data.email,
            phone: data.phone || 'N/A',
            qualification: data.qualification || 'N/A',
            experience: `${data.experienceYears} years`,
            gender: data.gender,
            address: data.address ? `${data.address.city}, ${data.address.state}, ${data.address.country}` : 'N/A',
            joinDate: data.joinedDate ? new Date(data.joinedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A',
            subjects: data.subjects || [],
            employeeId: 'TCH' + data.name.length + data.experienceYears, // Generate mock ID
            department: 'Faculty'
          });
        }
      } catch (error) {
        console.error("Error fetching header profile:", error);
      }
    };
    const fetchStats = async () => {
      try {
        const response = await api.get('/teacher/home/stats');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    fetchProfile();
    fetchStats();

    // Refresh stats every minute for unread count
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      // AuthContext handles state, App.jsx handles redirect
    } catch (error) {
      toast.error('Failed to logout');
    }
  };



  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b border-gray-100 md:px-8 h-20 transition-all duration-300">
        <div className="flex items-center gap-6">
          <button
            className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-all active:scale-95"
            onClick={toggleSidebar}
          >
            <Menu size={24} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">{currentPage}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded uppercase tracking-widest">Workspace</span>
              <span className="text-[10px] text-gray-300">/</span>
              <span className="text-[10px] font-semibold text-gray-400">Portal v2.4</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Notifications Badge */}
          <div className="flex items-center gap-2">
            <button
              className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-gray-50 rounded-xl transition-all relative group"
              title="Notifications"
            >
              <Bell size={20} className="group-hover:scale-110 transition-transform" />
              {stats.unreadMessages > 0 && (
                <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white shadow-sm animate-pulse">
                  {stats.unreadMessages}
                </span>
              )}
            </button>
          </div>

          {/* Profile Section */}
          <div
            className="group flex items-center gap-3 cursor-pointer pl-1 pr-1.5 py-1 rounded-2xl hover:bg-gray-50 transition-all active:scale-95"
            onClick={() => setIsProfileOpen(true)}
          >
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-md shadow-blue-200 flex items-center justify-center text-white font-bold uppercase transition-transform group-hover:rotate-3">
              {profileData.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="hidden lg:block text-left">
              <span className="block text-sm font-bold text-gray-900 leading-none">{profileData.name}</span>
              <span className="block text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">Active Member</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-95 shadow-sm sm:shadow-none"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>



      {/* Profile Modal */}
      {
        isProfileOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-3xl my-8 ">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-3xl relative ">
                <button
                  onClick={() => setIsProfileOpen(false)}
                  className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full p-2"
                >
                  <X size={24} />
                </button>
                <div className="flex items-center gap-4">
                  <div className="h-24 w-24 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/30 text-3xl font-bold uppercase">
                    {profileData.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{profileData.name}</h2>
                    <p className="text-blue-100">{profileData.employeeId} • {profileData.department}</p>
                    <p className="text-sm text-blue-100 mt-1">Joined: {profileData.joinDate}</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Contact Information */}
                  <div className="p-5 bg-blue-50 rounded-2xl">
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <User size={20} className="text-blue-600" />
                      Contact Information
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Mail size={18} className="text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Email</p>
                          <p className="text-sm font-medium text-gray-800">{profileData.email}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone size={18} className="text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Phone</p>
                          <p className="text-sm font-medium text-gray-800">{profileData.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin size={18} className="text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Address</p>
                          <p className="text-sm font-medium text-gray-800">{profileData.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div className="p-5 bg-blue-50 rounded-2xl">
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <Calendar size={20} className="text-blue-600" />
                      Professional Details
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-500">Department</p>
                        <p className="text-sm font-medium text-gray-800">{profileData.department}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Qualification</p>
                        <p className="text-sm font-medium text-gray-800">{profileData.qualification}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Experience</p>
                        <p className="text-sm font-medium text-gray-800">{profileData.experience}</p>
                      </div>
                    </div>
                  </div>

                  {/* Teaching Subjects */}
                  <div className="md:col-span-2 p-5 bg-blue-50 rounded-2xl">
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <Bell size={20} className="text-blue-600" />
                      Teaching Subjects
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {profileData.subjects && profileData.subjects.length > 0 ? (
                        profileData.subjects.map((sub, idx) => (
                          <span key={idx} className="px-4 py-2 bg-white rounded-full text-sm font-medium text-gray-700 border border-blue-200">
                            {sub.name} – {sub.className}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500 italic">No subjects assigned</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-gray-200 flex gap-3">
                <button
                  onClick={() => setIsProfileOpen(false)}
                  className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200"
                >
                  Close
                </button>
                <button className="flex-1 py-2 px-4 bg-blue-100 text-blue-600 font-medium rounded-xl hover:bg-blue-200 flex items-center justify-center gap-2">
                  <Edit2 size={18} />
                  Edit Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 py-2 px-4 bg-blue-500 text-white font-medium rounded-xl hover:bg-red-600 flex items-center justify-center gap-2"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )
      }
    </>
  );
};

export default Header;
