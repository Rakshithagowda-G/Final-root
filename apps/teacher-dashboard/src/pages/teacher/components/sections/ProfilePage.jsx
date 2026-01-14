import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Briefcase, Award, Edit2, Save, X, Loader2 } from 'lucide-react';
import api from '../../../../lib/api';

const ProfilePage = () => {
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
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
            department: "Faculty",
            joinDate: data.joinedDate ? new Date(data.joinedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A',
            address: data.address ? `${data.address.city}, ${data.address.state}, ${data.address.country}` : 'N/A',
            subjects: data.subjects || [],
            bio: "Passionate educator dedicated to student success."
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        <p className="text-gray-500 font-medium animate-pulse">Loading your profile...</p>
      </div>
    );
  }

  if (!profileData) {
    return <div className="p-10 text-center text-gray-500">Failed to load profile data.</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Profile Header */}
      <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center border-4 border-blue-500 text-3xl font-bold text-blue-600 uppercase">
                {profileData.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{profileData.name}</h2>
              <p className="text-blue-600 font-medium">{profileData.qualification}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-3 py-1 text-xs font-semibold bg-green-100 text-green-700 rounded-full">ACTIVE</span>
                <span className="px-3 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full">{profileData.gender}</span>
                <span className="px-3 py-1 text-xs font-semibold bg-blue-50 text-blue-600 rounded-full">Joined: {profileData.joinDate}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <div className="lg:col-span-2 p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-gray-800">
            <User className="text-blue-500" size={22} />
            Personal Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-gray-50 rounded-2xl transition-all hover:bg-blue-50">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Full Name</label>
              <p className="text-gray-800 font-semibold">{profileData.name}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl transition-all hover:bg-blue-50">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Email Address</label>
              <p className="text-gray-800 font-semibold flex items-center gap-2">
                <Mail size={16} className="text-blue-500" />
                {profileData.email}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl transition-all hover:bg-blue-50">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Phone Number</label>
              <p className="text-gray-800 font-semibold flex items-center gap-2">
                <Phone size={16} className="text-blue-500" />
                {profileData.phone}
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl transition-all hover:bg-blue-50">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Gender</label>
              <p className="text-gray-800 font-semibold">{profileData.gender}</p>
            </div>
            <div className="md:col-span-2 p-4 bg-gray-50 rounded-2xl transition-all hover:bg-blue-50">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Full Address</label>
              <p className="text-gray-800 font-semibold flex items-center gap-2">
                <MapPin size={16} className="text-blue-500" />
                {profileData.address}
              </p>
            </div>
            <div className="md:col-span-2 p-4 bg-gray-50 rounded-2xl transition-all hover:bg-blue-50">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Bio</label>
              <p className="text-gray-700 leading-relaxed">{profileData.bio}</p>
            </div>
          </div>
        </div>

        {/* Professional Information */}
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-gray-800">
              <Briefcase className="text-blue-500" size={22} />
              Experience
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-2xl text-center border border-blue-100">
                <p className="text-3xl font-bold text-blue-600">{profileData.experience}</p>
                <p className="text-xs font-bold text-blue-400 uppercase mt-1">Total Teaching Experience</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Qualification</label>
                <p className="text-gray-800 font-semibold">{profileData.qualification}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-2xl">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Teaching Subjects</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {profileData.subjects.length > 0 ? (
                    profileData.subjects.map((sub, idx) => (
                      <span key={idx} className="px-3 py-1 bg-white border border-blue-100 text-blue-700 text-xs font-medium rounded-full">
                        {sub.name} – {sub.className}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-500">N/A</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ProfilePage;
