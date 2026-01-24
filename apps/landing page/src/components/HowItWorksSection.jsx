import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// import { useNavigate } from 'react-router-dom'; // Uncomment if using React Router

export function HowItWorksSection() {
  const [activeTab, setActiveTab] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef(null);
  const progressIntervalRef = useRef(null);
  // const navigate = useNavigate(); // Uncomment if using React Router

  const STEP_DURATION = 3000; // 3 seconds per step
  const PROGRESS_UPDATE_INTERVAL = 50; // Update progress every 50ms

  const steps = [
    {
      id: 0,
      label: "Create Account",
      stepNumber: "01",
      title: "Create Your Account",
      description: "Sign up in seconds and join thousands of learners worldwide. Set up your profile, choose your interests, and get personalized course recommendations tailored to your goals.",
      image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&q=80",
      accent: "#5196fd",
      features: ["Quick signup process", "Personalized dashboard", "Free trial access", "Mobile & desktop sync"]
    },
    {
      id: 1,
      label: "Choose Path",
      stepNumber: "02",
      title: "Choose Your Learning Path",
      description: "Explore our extensive catalog of courses across technology, business, and creative fields. Browse by category, skill level, or career goal to find the perfect courses for you.",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80",
      accent: "#8f89ff",
      features: ["1200+ courses", "Multiple skill levels", "Career-focused paths", "Expert recommendations"]
    },
    {
      id: 2,
      label: "Start Learning",
      stepNumber: "03",
      title: "Start Learning Today",
      description: "Dive into engaging video lessons, hands-on projects, and interactive quizzes. Learn at your own pace with lifetime access to all course materials and resources.",
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80",
      accent: "#ec4899",
      features: ["Video lessons", "Hands-on projects", "Interactive quizzes", "Downloadable resources"]
    },
    {
      id: 3,
      label: "Track Progress",
      stepNumber: "04",
      title: "Track Progress & Earn Credentials",
      description: "Monitor your learning journey with detailed progress tracking. Complete courses to earn industry-recognized certificates and showcase your achievements to employers.",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80",
      accent: "#14b8a6",
      features: ["Progress tracking", "Verified certificates", "Skill assessments", "Portfolio building"]
    },
  ];

  // Auto-advance to next step
  useEffect(() => {
    if (!isPaused) {
      // Clear existing intervals
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

      // Reset progress
      setProgress(0);

      // Update progress bar
      let currentProgress = 0;
      progressIntervalRef.current = setInterval(() => {
        currentProgress += (PROGRESS_UPDATE_INTERVAL / STEP_DURATION) * 100;
        if (currentProgress >= 100) {
          currentProgress = 100;
        }
        setProgress(currentProgress);
      }, PROGRESS_UPDATE_INTERVAL);

      // Move to next step
      intervalRef.current = setInterval(() => {
        setActiveTab((prev) => (prev + 1) % steps.length);
      }, STEP_DURATION);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    };
  }, [activeTab, isPaused, steps.length]);

  const handleTabClick = (index) => {
    setActiveTab(index);
    setProgress(0);
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  // Navigation handler
  const handleNavigateToApplication = () => {
    // Option 1: Using React Router (uncomment if using React Router)
    // navigate('/apply');
    
    // Option 2: Using plain JavaScript redirect
    window.location.href = '/apply';
    
    // Option 3: Using Next.js router (uncomment if using Next.js)
    // import { useRouter } from 'next/router';
    // const router = useRouter();
    // router.push('/apply');
  };

  return (
    <section className="w-full max-w-7xl mx-auto py-20 px-4 sm:px-6 bg-black">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-16 space-y-6">
        <div data-aos="fade-up" data-aos-duration="800" data-aos-offset="100" className="inline-block">
          <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-300">Simple Process</span>
          </div>
        </div>

        <h2 data-aos="fade-up" data-aos-duration="1000" data-aos-delay="100" data-aos-offset="100" className="text-5xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight leading-[1.1]">
          How It{" "}
          <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Works
          </span>
        </h2>

        <p data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100" className="text-xl text-gray-400 leading-relaxed">
          Start your learning journey in just 4 simple steps and unlock your potential
        </p>
      </div>

      {/* Step Tabs with Progress Bars */}
      <div data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100" className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-8">
        {steps.map((step, index) => (
          <button
            key={step.id}
            onClick={() => handleTabClick(index)}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className={`group relative px-4 sm:px-6 py-3 rounded-xl font-semibold transition-all duration-300 overflow-hidden ${
              activeTab === index
                ? 'text-white shadow-lg scale-105'
                : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10'
            }`}
            style={activeTab === index ? { 
              backgroundColor: step.accent,
              boxShadow: `0 10px 40px -10px ${step.accent}80`
            } : {}}
          >
            {/* Progress Bar */}
            {activeTab === index && (
              <motion.div
                className="absolute bottom-0 left-0 h-1 bg-white/30"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.05, ease: 'linear' }}
              />
            )}

            {/* Step Number Badge */}
            <div className="flex items-center gap-2 sm:gap-3 relative z-10">
              <span 
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all ${
                  activeTab === index 
                    ? 'bg-white/20' 
                    : 'bg-white/5 group-hover:bg-white/10'
                }`}
              >
                {step.stepNumber}
              </span>
              <span className="hidden sm:inline text-sm sm:text-base">{step.label}</span>
              <span className="sm:hidden text-sm">{step.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Play/Pause Control */}
      <div data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100" className="flex justify-center mb-8">
        <button
          onClick={togglePause}
          className="group flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all"
        >
          {isPaused ? (
            <>
              <svg className="w-4 h-4 text-gray-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
              <span className="text-sm text-gray-400 group-hover:text-white">Play</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4 text-gray-400 group-hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
              <span className="text-sm text-gray-400 group-hover:text-white">Pause</span>
            </>
          )}
        </button>
      </div>

      {/* Overall Progress Line */}
      <div data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100" className="relative mb-12 hidden md:block">
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: steps[activeTab].accent }}
            animate={{ width: `${((activeTab + (progress / 100)) / steps.length) * 100}%` }}
            transition={{ duration: 0.1, ease: 'linear' }}
          />
        </div>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center rounded-2xl border border-white/10 bg-black/40 backdrop-blur-sm p-6 sm:p-8 lg:p-12 relative overflow-hidden"
        >
          {/* Background Gradient */}
          <div 
            className="absolute inset-0 opacity-5"
            style={{
              background: `radial-gradient(circle at top right, ${steps[activeTab].accent}, transparent 70%)`
            }}
          />

          {/* Left - Content */}
          <div className="w-full lg:w-1/2 relative z-10">
            {/* Step Badge */}
            <div className="flex items-center gap-3 mb-6">
              <div 
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-bold text-xl sm:text-2xl text-white relative overflow-hidden"
                style={{ backgroundColor: steps[activeTab].accent }}
              >
                {steps[activeTab].stepNumber}
                
                {/* Circular Progress */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    opacity="0.2"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="white"
                    strokeWidth="3"
                    strokeDasharray={283}
                    strokeDashoffset={283 - (283 * progress) / 100}
                    opacity="0.8"
                  />
                </svg>
              </div>
              <div>
                <div className="text-xs sm:text-sm text-gray-400 uppercase tracking-wider">
                  Step {activeTab + 1} of {steps.length}
                </div>
                <div className="text-xs text-gray-500">
                  {isPaused ? 'Paused' : 'Auto-playing'}
                </div>
              </div>
            </div>

            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              {steps[activeTab].title}
            </h3>
            
            <p className="text-gray-400 text-base sm:text-lg leading-relaxed mb-8">
              {steps[activeTab].description}
            </p>
            
            {/* Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-8">
              {steps[activeTab].features.map((feature, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 text-gray-300 bg-white/5 rounded-lg p-3 hover:bg-white/10 transition-colors"
                >
                  <svg 
                    className="w-5 h-5 shrink-0" 
                    style={{ color: steps[activeTab].accent }}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm sm:text-base font-medium">{feature}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleNavigateToApplication}
                className="px-6 py-3 rounded-xl font-semibold text-white transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                style={{ 
                  backgroundColor: steps[activeTab].accent,
                  boxShadow: `0 10px 40px -10px ${steps[activeTab].accent}80`
                }}
              >
                {activeTab === 0 ? 'Get Started' : activeTab === steps.length - 1 ? 'View All Courses' : 'Continue'}
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
              
              {activeTab < steps.length - 1 && (
                <button
                  onClick={() => handleTabClick(activeTab + 1)}
                  className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl font-medium text-gray-300 hover:bg-white/10 transition-all"
                >
                  Next Step →
                </button>
              )}
            </div>
          </div>

          {/* Right - Image */}
          <div className="w-full lg:w-1/2 relative z-10">
            <motion.div 
              className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <img 
                src={steps[activeTab].image}
                alt={steps[activeTab].title}
                className="w-full aspect-4/3 object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent"></div>
              
              {/* Floating Step Badge on Image */}
              <div 
                className="absolute top-6 left-6 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex flex-col items-center justify-center text-white backdrop-blur-xl border border-white/20"
                style={{ backgroundColor: `${steps[activeTab].accent}40` }}
              >
                <span className="text-xs text-white/80 font-medium">STEP</span>
                <span className="text-2xl sm:text-3xl font-bold">{steps[activeTab].stepNumber}</span>
              </div>
            </motion.div>

            {/* Decorative Elements */}
            <div 
              className="absolute -z-10 -bottom-10 -right-10 w-64 h-64 rounded-full blur-3xl opacity-20"
              style={{ backgroundColor: steps[activeTab].accent }}
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Step Navigation Dots */}
      <div data-aos="fade-up" data-aos-duration="1000" data-aos-delay="200" data-aos-offset="100" className="flex justify-center gap-2 mt-8">
        {steps.map((step, index) => (
          <button
            key={step.id}
            onClick={() => handleTabClick(index)}
            className="group relative"
            aria-label={`Go to step ${index + 1}`}
          >
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                activeTab === index ? 'w-8' : 'w-2 hover:w-4'
              }`}
              style={{ 
                backgroundColor: activeTab === index ? step.accent : '#ffffff20',
              }}
            />
            {/* Progress indicator for active dot */}
            {activeTab === index && (
              <motion.div
                className="absolute top-0 left-0 h-2 rounded-full"
                style={{ backgroundColor: 'white', opacity: 0.5 }}
                animate={{ width: `${(progress / 100) * 32}px` }}
                transition={{ duration: 0.05, ease: 'linear' }}
              />
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
