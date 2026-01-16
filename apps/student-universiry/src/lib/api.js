const API_BASE_URL = 'http://localhost:3002/api/student';

const handleResponse = async (response) => {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'An error occurred' }));
        throw new Error(error.message || 'Network response was not ok');
    }
    return response.json();
};

export const logout = () =>
    fetch(`${API_BASE_URL}/auth/logout`, { method: 'POST', credentials: 'include' }).then(handleResponse);

export const getWelcomeData = () =>
    fetch(`${API_BASE_URL}/home/welcome`, { credentials: 'include' }).then(handleResponse);

export const getHomeSummary = () =>
    fetch(`${API_BASE_URL}/home/summary`, { credentials: 'include' }).then(handleResponse);

export const getTopAssignments = () =>
    fetch(`${API_BASE_URL}/home/assignments`, { credentials: 'include' }).then(handleResponse);

export const getLatestAnnouncements = () =>
    fetch(`${API_BASE_URL}/announcements/home`, { credentials: 'include' }).then(handleResponse);

export const getAnnouncementsHome = getLatestAnnouncements;

export const getAnnouncementsDashboard = () =>
    fetch(`${API_BASE_URL}/announcements/dashboard`, { credentials: 'include' }).then(handleResponse);

export const getAnnouncements = () =>
    fetch(`${API_BASE_URL}/announcements`, { credentials: 'include' }).then(handleResponse);


export const getGradeBook = () =>
    fetch(`${API_BASE_URL}/home/gradebook`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceOverview = () =>
    fetch(`${API_BASE_URL}/home/attendance-overview`, { credentials: 'include' }).then(handleResponse);

export const getAllCourses = () =>
    fetch(`${API_BASE_URL}/courses`, { credentials: 'include' }).then(handleResponse);

export const getCourseDetails = (courseId) =>
    fetch(`${API_BASE_URL}/courses/${courseId}`, { credentials: 'include' }).then(handleResponse);

export const getResultOverview = () =>
    fetch(`${API_BASE_URL}/results/overview`, { credentials: 'include' }).then(handleResponse);

export const getResultSubjects = () =>
    fetch(`${API_BASE_URL}/results/subjects`, { credentials: 'include' }).then(handleResponse);

export const getPerformanceChart = () =>
    fetch(`${API_BASE_URL}/results/performance`, { credentials: 'include' }).then(handleResponse);

export const getTeacherRemarks = () =>
    fetch(`${API_BASE_URL}/results/remarks`, { credentials: 'include' }).then(handleResponse);

export const getTopSubjects = () =>
    fetch(`${API_BASE_URL}/results/top-subjects`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceHeader = () =>
    fetch(`${API_BASE_URL}/attendance/header`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceMonthlyRate = () =>
    fetch(`${API_BASE_URL}/attendance/monthly`, { credentials: 'include' }).then(handleResponse);

export const getAttendanceSummary = () =>
    fetch(`${API_BASE_URL}/attendance/summary`, { credentials: 'include' }).then(handleResponse);

export const getSubjectWiseAttendance = () =>
    fetch(`${API_BASE_URL}/attendance/subjects`, { credentials: 'include' }).then(handleResponse);

export const getTodayEvents = () =>
    fetch(`${API_BASE_URL}/timetable/today`, { credentials: 'include' }).then(handleResponse);

export const getTomorrowClasses = () =>
    fetch(`${API_BASE_URL}/timetable/tomorrow`, { credentials: 'include' }).then(handleResponse);

export const getUpcomingEvents = () =>
    fetch(`${API_BASE_URL}/timetable/upcoming`, { credentials: 'include' }).then(handleResponse);

export const getAssignmentSummary = () =>
    fetch(`${API_BASE_URL}/assignments/summary`, { credentials: 'include' }).then(handleResponse);

export const getAssignments = () =>
    fetch(`${API_BASE_URL}/assignments`, { credentials: 'include' }).then(handleResponse);

export const getSubmitTodayAssignments = () =>
    fetch(`${API_BASE_URL}/assignments/submit-today`, { credentials: 'include' }).then(handleResponse);

export const getDownloadUrl = (assignmentId) =>
    fetch(`${API_BASE_URL}/assignments/${assignmentId}/download`, { credentials: 'include' }).then(handleResponse);

export const submitAssignment = (assignmentId, fileUrl) =>
    fetch(`${API_BASE_URL}/assignments/${assignmentId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileUrl }),
        credentials: 'include'
    }).then(handleResponse);

export const getStudentProfile = () =>
    fetch(`${API_BASE_URL}/profile`, { credentials: 'include' }).then(handleResponse);

export const getStudentSubjects = () =>
    fetch(`${API_BASE_URL}/subjects`, { credentials: 'include' }).then(handleResponse);

// E-Library APIs
export const getLibraryBooks = (educationLevel = 'university') =>
    fetch(`${API_BASE_URL}/library/books?educationLevel=${educationLevel}`, { credentials: 'include' }).then(handleResponse);

export const getLibraryNewArrivals = (educationLevel = 'university') =>
    fetch(`${API_BASE_URL}/library/books/new-arrivals?educationLevel=${educationLevel}`, { credentials: 'include' }).then(handleResponse);

// Note APIs (E-Library v2)
export const getNoteSubjects = () =>
    fetch(`${API_BASE_URL}/library/notes/subjects`, { credentials: 'include' }).then(handleResponse);

export const getNoteChapters = (subjectId) =>
    fetch(`${API_BASE_URL}/library/subjects/${subjectId}/chapters`, { credentials: 'include' }).then(handleResponse);

export const getChapterNotes = (chapterName, subjectId) =>
    fetch(`${API_BASE_URL}/library/chapters/${encodeURIComponent(chapterName)}/notes?subjectId=${subjectId}`, { credentials: 'include' }).then(handleResponse);

export const downloadNote = (noteId) =>
    fetch(`${API_BASE_URL}/library/notes/download/${noteId}`, { credentials: 'include' }).then(handleResponse);

// Legacy Books APIs
export const downloadBookPdf = (bookId) =>
    fetch(`${API_BASE_URL}/library/books/download/${bookId}`, { credentials: 'include' }).then(handleResponse);

// Exam APIs
export const getStudentExams = () =>
    fetch(`${API_BASE_URL}/exams`, { credentials: 'include' }).then(handleResponse);

export const submitExamAnswer = (examId, answerSheetUrl) =>
    fetch(`${API_BASE_URL}/exams/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId, answerSheetUrl }),
        credentials: 'include'
    }).then(handleResponse);

export const getStudentMeetings = () =>
    fetch(`${API_BASE_URL}/meetings`, { credentials: 'include' }).then(handleResponse);

export const getExamResult = (examId) =>
    fetch(`${API_BASE_URL}/exams/${examId}/result`, { credentials: 'include' }).then(handleResponse);

export const getLatestStudentResult = () =>
    fetch(`${API_BASE_URL}/results/latest`, { credentials: 'include' }).then(handleResponse);

export const getAllStudentResults = () =>
    fetch(`${API_BASE_URL}/results`, { credentials: 'include' }).then(handleResponse);

export const getStudentHomeOverview = () =>
    fetch(`${API_BASE_URL}/home/overview`, { credentials: 'include' }).then(handleResponse);
