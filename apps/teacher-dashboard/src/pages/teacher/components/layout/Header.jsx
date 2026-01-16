// Header component 
import React, { useState, useEffect } from 'react';
import { Menu, Bell, Settings, X, User, Lock, Palette, Globe, LogOut, Mail, Phone, MapPin, Calendar, Edit2, Check } from 'lucide-react';
import { MOCK_USER } from '../../data/mockData';
import api from '../../../../lib/api';
import { useAuth } from '../../../../context/AuthContext';
import { toast } from 'sonner';

const Header = ({ toggleSidebar, currentPage }) => {
  const { logout } = useAuth();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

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
    fetchProfile();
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
      <header className="sticky top-0 z-20 flex items-center justify-between p-4 bg-white shadow-sm md:p-5">
        <div className="flex items-center gap-4">
          <button className="lg:hidden text-gray-600" onClick={toggleSidebar}>
            <Menu size={24} />
          </button>
          <h1 className="text-xl font-semibold text-gray-800">{currentPage}</h1>
        </div>
        <div className="flex items-center gap-4">

          {/* Settings Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="text-gray-500 hover:text-gray-800"
          >
            <Settings size={22} />
          </button>

          {/* Direct Logout Button */}
          <button
            onClick={handleLogout}
            className="p-2 text-gray-500 hover:text-red-600 transition-colors"
            title="Logout"
          >
            <LogOut size={22} />
          </button>

          {/* Profile Button */}
          <div
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 rounded-xl p-2 transition-colors"
            onClick={() => setIsProfileOpen(true)}
          >
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center border-2 border-[#2F69FF] text-blue-600 font-bold uppercase">
              {profileData.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="hidden md:block">
              <span className="block text-sm font-medium text-gray-800">{profileData.name}</span>
              <span className="block text-xs text-gray-500">View Profile</span>
            </div>
          </div>
        </div>
      </header>


      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-3xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Settings size={24} />
                <div>
                  <h3 className="text-xl font-semibold">Settings</h3>
                  <p className="text-sm text-blue-100">Manage your preferences</p>
                </div>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="text-white hover:bg-white/20 rounded-full p-2"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* Notifications Settings */}
                <div className="p-5 bg-blue-50 rounded-2xl">
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Bell size={20} className="text-blue-600" />
                    Notification Preferences
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800">Email Notifications</p>
                        <p className="text-sm text-gray-600">Receive notifications via email</p>
                      </div>
                      <button
                        onClick={() => setSettings({ ...settings, emailNotifications: !settings.emailNotifications })}
                        className={`w-12 h-6 rounded-full transition-colors ${settings.emailNotifications ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'
                          }`}></div>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800">Push Notifications</p>
                        <p className="text-sm text-gray-600">Receive push notifications</p>
                      </div>
                      <button
                        onClick={() => setSettings({ ...settings, pushNotifications: !settings.pushNotifications })}
                        className={`w-12 h-6 rounded-full transition-colors ${settings.pushNotifications ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.pushNotifications ? 'translate-x-6' : 'translate-x-1'
                          }`}></div>
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800">Weekly Reports</p>
                        <p className="text-sm text-gray-600">Receive weekly performance reports</p>
                      </div>
                      <button
                        onClick={() => setSettings({ ...settings, weeklyReports: !settings.weeklyReports })}
                        className={`w-12 h-6 rounded-full transition-colors ${settings.weeklyReports ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.weeklyReports ? 'translate-x-6' : 'translate-x-1'
                          }`}></div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Appearance Settings */}
                <div className="p-5 bg-blue-50 rounded-2xl">
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Palette size={20} className="text-blue-600" />
                    Appearance
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-800">Dark Mode</p>
                        <p className="text-sm text-gray-600">Use dark theme</p>
                      </div>
                      <button
                        onClick={() => setSettings({ ...settings, darkMode: !settings.darkMode })}
                        className={`w-12 h-6 rounded-full transition-colors ${settings.darkMode ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                      >
                        <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${settings.darkMode ? 'translate-x-6' : 'translate-x-1'
                          }`}></div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Regional Settings */}
                <div className="p-5 bg-blue-50 rounded-2xl">
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Globe size={20} className="text-blue-600" />
                    Regional Settings
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                      <select
                        value={settings.language}
                        onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option>English</option>
                        <option>Hindi</option>
                        <option>Spanish</option>
                        <option>French</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option>IST (UTC+5:30)</option>
                        <option>EST (UTC-5)</option>
                        <option>PST (UTC-8)</option>
                        <option>GMT (UTC+0)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Security Settings */}
                <div className="p-5 bg-blue-50 rounded-2xl">
                  <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Lock size={20} className="text-blue-600" />
                    Security
                  </h4>
                  <div className="space-y-3">
                    <button className="w-full py-2 px-4 bg-blue-100 text-blue-700 font-medium rounded-xl hover:bg-blue-200">
                      Change Password
                    </button>
                    <button className="w-full py-2 px-4 bg-blue-100 text-blue-700 font-medium rounded-xl hover:bg-blue-200">
                      Two-Factor Authentication
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="flex-1 py-2 px-4 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200"
              >
                Close
              </button>
              <button className="flex-1 py-2 px-4 bg-[#2F69FF] text-white font-medium rounded-xl hover:bg-blue-700 flex items-center justify-center gap-2">
                <Check size={18} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {isProfileOpen && (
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
      )}
    </>
  );
};

export default Header;
