
import { createContext, useContext, useState, useEffect } from 'react';
import ParentService from '../services/ParentService';

const AuthContext = createContext({
    isAuthenticated: false,
    isLoading: true,
    user: null, // Parent profile
    children: [], // List of linked students
    selectedChild: null,
    login: () => { },
    logout: () => { },
    selectChild: () => { },
});

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [childrenList, setChildrenList] = useState([]);
    const [selectedChild, setSelectedChild] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check Session on Mount
    useEffect(() => {
        const initAuth = async () => {
            try {
                const data = await ParentService.checkSession();
                if (data.success && data.isAuthenticated) {
                    setIsAuthenticated(true);
                    setUser(data.parent);

                    // Optionally fetch children details immediately to populate selector
                    // The session endpoint might return studentIds array, but we need full details
                    // We can fetch home summary to get children details? 
                    // Or just wait for Dashboard to load. 
                    // Let's populate minimal children list from session if possible, 
                    // but session usually only has IDs. 
                    // Best to fetch profile or home here? 
                    // Let's lazy load children in the dashboard, or fetch profile here.

                    const profileData = await ParentService.getProfile();
                    if (profileData.success && profileData.profile.children) {
                        setChildrenList(profileData.profile.children);
                        if (profileData.profile.children.length > 0) {
                            setSelectedChild(profileData.profile.children[0]);
                        }
                    }
                }
            } catch (error) {
                console.error("Auth check failed", error);
            } finally {
                setIsLoading(false);
            }
        };
        initAuth();
    }, []);

    const logout = async () => {
        try {
            await ParentService.logout();
            setIsAuthenticated(false);
            setUser(null);
            setChildrenList([]);
            setSelectedChild(null);
            window.location.href = 'http://localhost:5173/login'; // Redirect to Login App
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const selectChild = (childId) => {
        const child = childrenList.find(c => c._id === childId || c.studentId === childId);
        if (child) setSelectedChild(child);
    };

    return (
        <AuthContext.Provider value={{
            isAuthenticated,
            isLoading,
            user,
            children: childrenList,
            selectedChild,
            logout,
            selectChild
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
