const API_BASE_URL = 'http://localhost:3002/api/student';

// Default to Middle School Student (STU002) for this dashboard
const DEFAULT_STUDENT_ID = 'STU002';

const handleResponse = async (response) => {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'An error occurred' }));
        throw new Error(error.message || 'Network response was not ok');
    }
    return response.json();
};

export const logout = () =>
    fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' }).then(handleResponse);

export const getWelcomeData = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/home/welcome?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getHomeSummary = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/home/summary?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getTopAssignments = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/home/assignments?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getLatestAnnouncements = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/home/announcements?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAnnouncementsDashboard = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/announcements/dashboard?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAnnouncements = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/announcements?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);


export const getGradeBook = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/home/gradebook?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceOverview = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/home/attendance-overview?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getPerformanceCharts = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/home/performance?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAllCourses = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/courses?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getCourseDetails = (courseId) =>
    fetch(`${API_BASE_URL}/courses/${courseId}`, { credentials: 'include' }).then(handleResponse);

export const getResultOverview = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/results/overview?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getResultSubjects = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/results/subjects?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getPerformanceChart = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/results/performance?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getTeacherRemarks = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/results/remarks?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getTopSubjects = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/results/top-subjects?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceHeader = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/attendance/header?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceMonthlyRate = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/attendance/monthly-rate?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceSummary = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/attendance/summary?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getSubjectWiseAttendance = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/attendance/subject-wise?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getTodayEvents = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/events/today?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getUpcomingEvents = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/events/upcoming?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAssignmentSummary = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/assignments/summary?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getAssignments = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/assignments?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getSubmitTodayAssignments = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/assignments/submit-today?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const getDownloadUrl = (assignmentId, studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/assignments/${assignmentId}/download?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const submitAssignment = (assignmentId, fileUrl, studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/assignments/${assignmentId}/submit?studentId=${studentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileUrl }),
        credentials: 'include'
    }).then(handleResponse);

export const getStudentProfile = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/profile?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

// E-Library APIs
export const getLibraryBooks = (educationLevel = 'middle') =>
    fetch(`${API_BASE_URL}/library/books?educationLevel=${educationLevel}`, { credentials: 'include' }).then(handleResponse);

export const getLibraryNewArrivals = (educationLevel = 'middle') =>
    fetch(`${API_BASE_URL}/library/books/new-arrivals?educationLevel=${educationLevel}`, { credentials: 'include' }).then(handleResponse);

export const downloadBookPdf = (bookId) =>
    fetch(`${API_BASE_URL}/library/books/download/${bookId}`, { credentials: 'include' }).then(handleResponse);

// Exam APIs
export const getStudentExams = (studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/exams?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);

export const submitExamAnswer = (examId, answerSheetUrl, studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/exams/submit?studentId=${studentId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId, answerSheetUrl }),
        credentials: 'include'
    }).then(handleResponse);

export const getExamResult = (examId, studentId = DEFAULT_STUDENT_ID) =>
    fetch(`${API_BASE_URL}/exams/${examId}/result?studentId=${studentId}`, { credentials: 'include' }).then(handleResponse);
