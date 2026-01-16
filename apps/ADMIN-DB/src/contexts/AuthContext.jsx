
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';

const AuthContext = createContext({
    isAuthenticated: false,
    isLoading: true,
    admin: null,
    login: async () => { },
    logout: async () => { }
});

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [admin, setAdmin] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check session on load
    useEffect(() => {
        const checkSession = async () => {
            try {
                const { data } = await api.get('/admin/auth/session');
                if (data.success && data.isAuthenticated) {
                    setIsAuthenticated(true);
                    setAdmin(data.admin);
                } else {
                    setIsAuthenticated(false);
                    setAdmin(null);
                }
            } catch (error) {
                console.error('Session check failed', error);
                setIsAuthenticated(false);
            } finally {
                setIsLoading(false);
            }
        };
        checkSession();
    }, []);

    const login = async (email, password) => {
        // Login logic usually handled in Login component, 
        // but updating state here is good if needed.
        // For now, we assume Login component forces a reload or calls checkSession.
        // Let's provide a manual state update function.
        try {
            const { data } = await api.get('/admin/auth/session');
            if (data.success && data.isAuthenticated) {
                setIsAuthenticated(true);
                setAdmin(data.admin);
                return true;
            }
        } catch (e) {
            return false;
        }
        return false;
    };

    const logout = async () => {
        try {
            await api.post('/admin/auth/logout');
            setIsAuthenticated(false);
            setAdmin(null);
            // Optional: Redirect to login
            window.location.href = '/login';
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, isLoading, admin, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
