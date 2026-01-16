import { createContext, useContext, useState, useEffect } from 'react';
import ParentService from '../services/ParentService';

const ParentAuthContext = createContext({
    isAuthenticated: false,
    isLoading: true,
    user: null, // Parent profile
    children: [], // List of linked students
    selectedChild: null,
    login: () => { },
    logout: () => { },
    selectChild: () => { },
});

export const ParentAuthProvider = ({ children }) => {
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

                    // Backend returns { success: true, parent: { ... } }
                    setUser(data.parent);

                    // Fetch full profile to get children details
                    const profileResponse = await ParentService.getProfile();

                    // Robustly handle profile response structure
                    // Could be { success: true, profile: { children: [] } } OR flattened { success: true, children: [], ... }
                    let childrenData = [];

                    if (profileResponse.success) {
                        if (profileResponse.profile && Array.isArray(profileResponse.profile.children)) {
                            childrenData = profileResponse.profile.children;
                        } else if (Array.isArray(profileResponse.children)) {
                            childrenData = profileResponse.children;
                        }
                    }

                    setChildrenList(childrenData);

                    if (childrenData.length > 0) {
                        setSelectedChild(childrenData[0]);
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
            window.location.href = 'http://localhost:3000'; // Redirect to Login App (Port 3000)
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const selectChild = (childId) => {
        const child = childrenList.find(c => c._id === childId || c.studentId === childId);
        if (child) setSelectedChild(child);
    };

    return (
        <ParentAuthContext.Provider value={{
            isAuthenticated,
            isLoading,
            user,
            children: childrenList,
            selectedChild,
            logout,
            selectChild
        }}>
            {children}
        </ParentAuthContext.Provider>
    );
};

export const useParentAuth = () => useContext(ParentAuthContext);

// Backwards compatibility alias if needed, but we should migrate
export const useAuth = useParentAuth;
