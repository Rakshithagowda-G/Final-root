import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/lib/axios';
import { toast } from 'sonner';

const ProfileContext = createContext({
  profileDialogOpen: false,
  setProfileDialogOpen: () => { },
  profileData: null,
  setProfileData: () => { },
  loading: false,
  fetchProfile: () => { },
  updateProfile: () => { },
});

export const ProfileProvider = ({ children }) => {
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "Admin User",
    email: "admin@lms.com",
    phone: "",
    profilePicture: null
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/profile');
      if (response.data.success) {
        const data = response.data.data;
        setProfileData({
          name: data.name,
          email: data.email,
          phone: data.phone || "",
          profilePicture: data.profileImage || null
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      // Don't show toast on mount error to avoid annoyance if session is missing
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (newData) => {
    try {
      setLoading(true);
      const response = await api.put('/admin/profile', {
        name: newData.name,
        phone: newData.phone,
        profileImage: newData.profilePicture
      });

      if (response.data.success) {
        setProfileData({
          ...profileData,
          ...newData
        });
        toast.success("Profile updated successfully");
        return true;
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <ProfileContext.Provider
      value={{
        profileDialogOpen,
        setProfileDialogOpen,
        profileData,
        setProfileData,
        loading,
        fetchProfile,
        updateProfile
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within ProfileProvider');
  }
  return context;
};
