import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from './contexts/SidebarContext';
import { cn } from '@/lib/utils';
import { useSidebar } from './contexts/SidebarContext';
import Layout from './components/layout/Layout';
import Dashboard from "./pages/Dashboard";
import AddTeacher from "./pages/AddTeacher";
import Teachers from "./pages/Teachers";
import Students from "./pages/Students";
import StudentDetail from "./pages/StudentDetail";
import AddStudent from "./pages/AddStudent";
import Parents from "./pages/Parents";
import Subjects from "./pages/Subjects";
import Attendance from "./pages/Attendance";
import Results from "./pages/Results";
import Announcements from "./pages/Announcements";
import CreateClass from "./pages/CreateClass";
import Timetable from "./pages/Timetable";
import Exams from "./pages/Exams";
import AdminManagement from "./pages/AdminManagement";
import ContactRequests from "./pages/ContactRequests";
import Messages from "./pages/Messages";

import { ProfileProvider } from "@/contexts/ProfileContext";
import { AuthProvider } from './contexts/AuthContext';

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <ProfileProvider>
          <SidebarProvider>
            <BrowserRouter>
              <div className="min-h-screen bg-sidebar p-3">
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/contact-requests" element={<ContactRequests />} />
                    <Route path="/messages" element={<Messages />} />

                    <Route path="/add-teacher" element={<AddTeacher />} />
                    <Route path="/teachers" element={<Teachers />} />
                    <Route path="/edit-teacher/:id" element={<AddTeacher />} />
                    <Route path="/students" element={<Students />} />
                    <Route path="/admin/students" element={<Students />} />
                    <Route path="/admin/students/:id" element={<StudentDetail />} />
                    <Route path="/add-student" element={<AddStudent />} />
                    <Route path="/parents" element={<Parents />} />
                    <Route path="/subjects" element={<Subjects />} />
                    <Route path="/attendance" element={<Attendance />} />
                    <Route path="/results" element={<Results />} />
                    <Route path="/announcements" element={<Announcements />} />
                    <Route path="/admin/create-class" element={<CreateClass />} />
                    <Route path="/admin/timetable" element={<Timetable />} />
                    <Route path="/admin/exams" element={<Exams />} />
                    <Route path="/admin/management" element={<AdminManagement />} />
                    <Route path="*" element={<div className="text-center p-6">Page not found</div>} />

                  </Routes>
                </Layout>
              </div>
            </BrowserRouter>
          </SidebarProvider>
        </ProfileProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

