
const BASE_URL = 'http://localhost:3002/api/parent';

// Helper to include credentials (cookies) in requests
const fetchWithAuth = async (url, options = {}) => {
    const config = {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    };
    const response = await fetch(url, config);
    if (!response.ok) {
        // Handle 401/403 specifically?
        if (response.status === 401) {
            // Redirect to login if needed, or throw specific error
        }
        const error = await response.json().catch(() => ({ message: 'An error occurred' }));
        throw new Error(error.message || 'Network response was not ok');
    }
    return response.json();
};

const ParentService = {
    // Auth
    checkSession: () => fetchWithAuth(`${BASE_URL}/auth/session`),
    logout: () => fetchWithAuth(`${BASE_URL}/auth/logout`, { method: 'POST' }),

    // Home Page
    getHomeSummary: () => fetchWithAuth(`${BASE_URL}/home`),
    getHomeAssignments: () => fetchWithAuth(`${BASE_URL}/home/assignments`),
    // Returns { success: true, children: [...] }

    // Announcements
    getAnnouncements: () => fetchWithAuth(`${BASE_URL}/announcements`),

    // Assignments
    getAssignments: () => fetchWithAuth(`${BASE_URL}/assignments`),

    // Attendance
    getAttendanceSummary: (studentId) => fetchWithAuth(`${BASE_URL}/attendance/summary${studentId ? `?studentId=${studentId}` : ''}`),

    // Monthly Attendance (Yearly Rate on UI)
    getYearlyAttendanceRate: (studentId) => fetchWithAuth(`${BASE_URL}/attendance/monthly${studentId ? `?studentId=${studentId}` : ''}`),

    // Subject Wise Attendance
    getSubjectWiseAttendance: (studentId) => fetchWithAuth(`${BASE_URL}/attendance/subjects${studentId ? `?studentId=${studentId}` : ''}`),

    // Results
    getResults: () => fetchWithAuth(`${BASE_URL}/results`),
    // Aliases for PerformancePage
    getLatestResults: () => fetchWithAuth(`${BASE_URL}/results`),
    // Performance Analytics (Real Data)
    getPerformanceAnalytics: (studentId) => fetchWithAuth(`${BASE_URL}/performance/analytics${studentId ? `?studentId=${studentId}` : ''}`),

    // Aliases for StudentDetailsPage
    getAttendanceHeader: (studentId) => fetchWithAuth(`${BASE_URL}/attendance/header${studentId ? `?studentId=${studentId}` : ''}`),


    // Meetings (Webinars)
    getMeetings: () => fetchWithAuth(`${BASE_URL}/meetings`),

    // Profile
    getProfile: () => fetchWithAuth(`${BASE_URL}/profile`),
};

export default ParentService;
