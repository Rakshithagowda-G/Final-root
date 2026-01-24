// src/App.tsx
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import AOS from 'aos';
import "../node_modules/aos/dist/aos.css";
import { ScrollProgress } from "./components/core/scroll-progress";
import { NavbarWithMenu } from "./components/ui/navbar-menu";
import HomePage from './pages/HomePage';
import { CareersPage } from './components/CareersPage';
import ApplicationPage from './pages/ApplicationPage';
import LoginRegister from './components/LoginRegister';

// Component to handle scroll restoration and hash navigation
function ScrollHandler() {
  const location = useLocation();

  useEffect(() => {
    // When route changes
    if (location.hash) {
      // If there's a hash, scroll to that element
      setTimeout(() => {
        const element = document.querySelector(location.hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      // No hash, scroll to top
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location]);

  return null;
}

function App() {
  useEffect(() => {
    // Disable browser's automatic scroll restoration
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Initialize AOS globally
    AOS.init({
      duration: 1000,
      once: false,
      mirror: true,
    });
  }, []);

  return (
    <BrowserRouter>
      <ScrollHandler />
      <ScrollProgress />

      {/* Route-based Navbar visibility */}
      <nav className="fixed left-0 top-0 z-50 w-full">
        <Routes>
          <Route path="/login" element={null} />
          <Route path="*" element={
            <NavbarWithMenu
              sections={[]}
              navItems={[
                { type: "link", label: "Home", href: "/#home" },
                { type: "link", label: "Courses", href: "/#courses" },
                { type: "link", label: "How it works", href: "/#how-it-works" },
                { type: "link", label: "About", href: "/#about" },
                { type: "link", label: "Pricing", href: "/#pricing" },
                { type: "link", label: "Careers", href: "/careers" },
                { type: "link", label: "Apply Now", href: "/apply" },
                { type: "link", label: "Login", href: "/login" },
              ]}
              cta={
                <Link
                  to="/login"
                  className="inline-block bg-linear-to-r from-indigo-600 to-blue-600 text-white px-6 py-2.5 rounded-2xl font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/50 hover:brightness-110 hover:-translate-y-0.5 hover:scale-105 transition-all duration-300 ease-out whitespace-nowrap"
                >
                  Log In
                </Link>
              }
            />
          } />
        </Routes>
      </nav>

      {/* ROUTES - Different pages */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/apply" element={<ApplicationPage />} />
        <Route path="/login" element={<LoginRegister />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
