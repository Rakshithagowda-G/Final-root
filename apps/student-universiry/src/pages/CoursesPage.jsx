import React from "react";
import { DashboardNavbar } from "@/components/ui/dashboard-navbar";
import { PageWithSidebar } from "@/components/layouts/PageWithSidebar";
import { useDarkMode } from "@/contexts/DarkModeContext";
import { SubjectsSection } from "@/components/ui/subjects-section";
import { useSearchParams } from "react-router-dom";

export function CoursesPage() {
  return (
    <PageWithSidebar>
      <CoursesPageContent />
    </PageWithSidebar>
  );
}

const CoursesPageContent = () => {
  const { darkMode } = useDarkMode();
  const [searchParams] = useSearchParams();
  const studentId = searchParams.get('studentId') || 'STU001';

  return (
    <div className="flex flex-1 min-w-0 h-full p-4 md:p-6">
      <div
        className={`w-full h-full rounded-xl shadow-lg flex flex-col overflow-hidden relative ${!darkMode ? 'bg-slate-100' : ''}`}
        style={darkMode ? {
          backgroundImage: "url('/img/body-background.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        } : {}}
      >
        {/* Static Navbar at top */}
        <DashboardNavbar />
        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative scrollbar-hide">
          <div className="max-w-[1200px] mx-auto">
            <SubjectsSection studentId={studentId} />
          </div>
        </div>
      </div>
    </div>
  );
};

