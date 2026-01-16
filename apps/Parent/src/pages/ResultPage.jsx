import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { Box, CircularProgress, Typography } from '@mui/material';
import { PageWithSidebar } from '../components/layouts/PageWithSidebar';
import { DashboardNavbar } from '../components/ui/dashboard-navbar';
import ResultProfileCard from '../components/results/ResultProfileCard';
import TopPerformersCard from '../components/results/TopPerformersCard';
import RoundedPieChart from '../components/results/RoundedPieChart';
import ActivityCard from '../components/results/ActivityCard';
import CoursePerformance from '../components/results/CoursePerformance';
import ParentService from '../services/ParentService';
import { useParentAuth } from '../contexts/ParentAuthContext';
import avatar from '../assets/images/avatar-simmmple.png';

function ResultPage() {
  const { selectedChild } = useParentAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Data states
  const [overview, setOverview] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [topSubjects, setTopSubjects] = useState([]);
  const [remarks, setRemarks] = useState(null);
  const [studentName, setStudentName] = useState('');
  const [profileData, setProfileData] = useState(null);

  // Theme support: detect system theme or use a context if available
  // Here we use a local state synced with 'dark' class on html
  const [isDarkMode, setIsDarkMode] = useState(false);
  useEffect(() => {
    const checkTheme = () => setIsDarkMode(document.documentElement.classList.contains('dark'));
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const theme = createTheme({
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      primary: { main: '#6366f1' },
      secondary: { main: '#8b5cf6' },
    },
    typography: { fontFamily: '"Poppins", sans-serif' },
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedChild) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await ParentService.getResults(); // Gets ALL results
        if (response.success && response.results) {
          // Filter for selected child
          const childResults = response.results
            .filter(r => r.studentId === selectedChild.studentId)
            .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

          const latest = childResults[0];

          if (latest) {
            // TRANSFORM DATA
            const studentAvatar = selectedChild.profileImage || selectedChild.avatar || avatar;

            setOverview({
              examName: latest.testName || "Monthly Assessment",
              fullName: selectedChild.name,
              percentage: latest.percentage || 0,
              rank: latest.rank || "N/A",
              totalMarksObtained: latest.total || 0,
              totalMaxMarks: latest.subjects ? latest.subjects.reduce((sum, s) => sum + (s.maxMarks || 100), 0) : 0
            });

            const mappedSubjects = (latest.subjects || []).map(s => ({
              subject: s.subjectName,
              subjectName: s.subjectName,
              marks: s.marks,
              marksObtained: s.marks,
              maxMarks: s.maxMarks,
              grade: calculateGrade(s.marks, s.maxMarks)
            }));
            setSubjects(mappedSubjects);

            // Top Subjects: Sort by marks descending
            const sortedSubs = [...mappedSubjects].sort((a, b) => b.marks - a.marks).slice(0, 3);
            setTopSubjects(sortedSubs.map((s, i) => ({
              subject: s.subject,
              subjectName: s.subjectName,
              rank: i + 1,
              score: s.marks, // For Badge
              marks: s.marks,
              maxMarks: s.maxMarks,
              tagline: s.rank === 1 ? "Highest Score" : "Top Performer"
            })));

            setRemarks({
              teacherName: latest.teacherName || "Class Teacher",
              remarks: latest.remarks || "No remarks provided."
            });

            setStudentName(selectedChild.name);
            setProfileData({
              profileImage: studentAvatar
            });

          } else {
            // No results found
            setOverview(null);
            setStudentName(selectedChild.name);
            setProfileData({ profileImage: selectedChild.profileImage || selectedChild.avatar || avatar });
            setSubjects([]);
            setTopSubjects([]);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Failed to fetch results.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedChild]);

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <PageWithSidebar>
          <div className="flex flex-1 items-center justify-center min-h-[500px]">
            <CircularProgress />
            <Typography sx={{ mt: 2, ml: 2 }}>Loading Results...</Typography>
          </div>
        </PageWithSidebar>
      </ThemeProvider>
    );
  }

  if (error) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <PageWithSidebar>
          <div className="flex flex-1 items-center justify-center min-h-[500px]">
            <Typography color="error">{error}</Typography>
          </div>
        </PageWithSidebar>
      </ThemeProvider>
    );
  }

  if (!overview) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <PageWithSidebar>
          <DashboardNavbar />
          <div className="flex flex-1 items-center justify-center min-h-[500px]">
            <Typography variant="h6" color="textSecondary">No result records found for {selectedChild?.name || 'this student'}.</Typography>
          </div>
        </PageWithSidebar>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <PageWithSidebar>
        <div className="flex flex-1 min-w-0 h-full p-2 sm:p-3 md:p-4 lg:p-2 xl:p-6">
          <div className="w-full h-full bg-slate-100 dark:bg-slate-900 rounded-xl shadow-lg flex flex-col overflow-hidden relative">
            {/* Static Navbar at top */}
            <DashboardNavbar />
            {/* Scrollable content area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden relative scrollbar-hide">
              <div className="w-full max-w-[1600px] mx-auto px-6 lg:px-4 xl:px-6 py-6 lg:py-4 xl:py-6 space-y-8 lg:space-y-6 xl:space-y-8" style={{ fontFamily: "Poppins, sans-serif" }}>
                {/* Top Section: Profile on left, Top Performers + Subject Marks on right */}
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-4 xl:gap-6 w-full items-start">
                  {/* Column 1: Profile Information */}
                  <div className="w-full">
                    <ResultProfileCard
                      title="Profile Information"
                      avatar={profileData?.profileImage || avatar}
                      info={{
                        "Full Name": studentName || "Student",
                        "Test Name": overview?.examName || "Monthly Assessment",
                        "Teacher": remarks?.teacherName || "Not assigned",
                        "Remarks": remarks?.remarks || "No remarks available"
                      }}
                    />
                  </div>

                  {/* Columns 2 & 3: Top Performers and Subject Marks, with GPA cards below */}
                  <div className="w-full lg:col-span-1 xl:col-span-2 flex flex-col gap-6 lg:gap-4 xl:gap-6">
                    {/* Top row: Top Performers and Subject Marks */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-4 xl:gap-6 w-full">
                      <div className="w-full">
                        {/* Parent TopPerformersCard rewritten to expect topSubjects prop */}
                        <TopPerformersCard topSubjects={topSubjects} />
                      </div>

                      <div className="w-full">
                        {/* Parent RoundedPieChart rewritten to expect subjects prop */}
                        <RoundedPieChart subjects={subjects} />
                      </div>
                    </div>


                  </div>
                </div>

                {/* Course Performance Section */}
                <div className="w-full">
                  {/* Parent CoursePerformance rewritten to expect subjects prop */}
                  <CoursePerformance subjects={subjects} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </PageWithSidebar>
    </ThemeProvider>
  );
}

const calculateGrade = (marks, max) => {
  const p = max > 0 ? (marks / max) * 100 : 0;
  if (p >= 90) return 'A+';
  if (p >= 80) return 'A';
  if (p >= 70) return 'B';
  if (p >= 60) return 'C';
  if (p >= 50) return 'D';
  return 'F';
};

export default ResultPage;
