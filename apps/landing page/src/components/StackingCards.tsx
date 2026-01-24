import { ReactLenis } from 'lenis/react';
import { useTransform, motion, useScroll, MotionValue, AnimatePresence } from 'motion/react';
import { useRef, useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom'; // Uncomment if using React Router

const courses = [
  {
    title: 'Web Development',
    description:
      'Master modern web development with React, Next.js, and TypeScript. Build responsive, high-performance applications with industry best practices and cutting-edge tools.',
    detailedDescription: 
      'This comprehensive web development course takes you from fundamentals to advanced concepts. You\'ll learn to build full-stack applications using the latest technologies and best practices used by top tech companies worldwide.',
    src: 'web-dev.jpg',
    link: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=1200&auto=format&fit=crop&q=80',
    color: '#0a0a0a',
    accent: '#5196fd',
    duration: '12 weeks',
    level: 'Intermediate',
    modules: [
      'HTML5, CSS3, and Modern JavaScript',
      'React.js and Component Architecture',
      'Next.js and Server-Side Rendering',
      'TypeScript for Type-Safe Development',
      'State Management and API Integration',
      'Testing and Deployment'
    ],
    instructor: 'John Smith',
    students: '2,450',
    rating: '4.8'
  },
  {
    title: 'Machine Learning',
    description:
      'Dive into machine learning algorithms, neural networks, and predictive modeling. Learn Python, TensorFlow, and scikit-learn to build intelligent systems that learn from data.',
    detailedDescription:
      'Explore the fascinating world of machine learning and artificial intelligence. From fundamental algorithms to deep neural networks, this course provides hands-on experience with real-world datasets and industry-standard tools.',
    src: 'ml.jpg',
    link: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&auto=format&fit=crop&q=80',
    color: '#0a0a0a',
    accent: '#8f89ff',
    duration: '16 weeks',
    level: 'Advanced',
    modules: [
      'Python for Data Science and ML',
      'Supervised and Unsupervised Learning',
      'Neural Networks and Deep Learning',
      'TensorFlow and Keras Framework',
      'Computer Vision and NLP',
      'Model Deployment and MLOps'
    ],
    instructor: 'Dr. Sarah Johnson',
    students: '1,890',
    rating: '4.9'
  },
  {
    title: 'Artificial Intelligence',
    description:
      'Explore the frontiers of AI including deep learning, natural language processing, and computer vision. Create intelligent agents and understand the future of technology.',
    detailedDescription:
      'Dive deep into artificial intelligence and learn how to build systems that can perceive, reason, learn, and act. This advanced course covers cutting-edge AI techniques and their applications across industries.',
    src: 'ai.jpg',
    link: 'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=1200&auto=format&fit=crop&q=80',
    color: '#0a0a0a',
    accent: '#a78bfa',
    duration: '20 weeks',
    level: 'Advanced',
    modules: [
      'AI Fundamentals and Search Algorithms',
      'Advanced Deep Learning Architectures',
      'Natural Language Understanding',
      'Computer Vision and Image Recognition',
      'Reinforcement Learning',
      'Generative AI and Large Language Models'
    ],
    instructor: 'Prof. Michael Chen',
    students: '1,340',
    rating: '4.9'
  },
  {
    title: 'Blockchain Development',
    description:
      'Learn blockchain fundamentals, smart contract development with Solidity, and decentralized application (dApp) creation. Build on Ethereum and explore Web3 technologies.',
    detailedDescription:
      'Master blockchain technology and decentralized application development. Learn to create smart contracts, build dApps, and understand the revolutionary potential of Web3 and decentralized finance.',
    src: 'blockchain.jpg',
    link: 'https://images.unsplash.com/photo-1644143379190-08a5f055de1d?w=1200&auto=format&fit=crop&q=80',
    color: '#0a0a0a',
    accent: '#ec4899',
    duration: '14 weeks',
    level: 'Intermediate',
    modules: [
      'Blockchain Fundamentals and Cryptography',
      'Ethereum and Smart Contracts',
      'Solidity Programming Language',
      'Web3.js and DeFi Protocols',
      'NFT Development and Standards',
      'Security Best Practices and Auditing'
    ],
    instructor: 'Alex Rodriguez',
    students: '980',
    rating: '4.7'
  },
  {
    title: 'Data Science & Analytics',
    description:
      'Transform raw data into actionable insights using Python, R, and advanced analytics. Master data visualization, statistical analysis, and big data processing techniques.',
    detailedDescription:
      'Learn to extract meaningful insights from complex datasets. This course covers the entire data science pipeline from data collection and cleaning to advanced analytics and visualization.',
    src: 'data-science.jpg',
    link: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&auto=format&fit=crop&q=80',
    color: '#0a0a0a',
    accent: '#14b8a6',
    duration: '14 weeks',
    level: 'Intermediate',
    modules: [
      'Python and R for Data Science',
      'Data Cleaning and Preprocessing',
      'Statistical Analysis and Testing',
      'Data Visualization and Dashboards',
      'SQL and Database Management',
      'Machine Learning for Data Science'
    ],
    instructor: 'David Park',
    students: '1,750',
    rating: '4.8'
  },
];

export default function StackingCards(): JSX.Element {
  const container = useRef(null);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end'],
  });

  return (
    <ReactLenis root options={{ enabled: !selectedCourse }}>
      <main className='bg-black font-sans' ref={container}>
        <section className='relative text-white min-h-[60vh] w-full bg-black flex items-center justify-center overflow-hidden px-4 sm:px-6 py-8 sm:py-12'>
          {/* Grid background */}
          <div className='absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[32px_32px] sm:bg-size-[64px_64px]'></div>
          
          {/* Radial gradient overlay */}
          <div className='absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),transparent)]'></div>

          <div className='relative z-10 max-w-7xl mx-auto px-4 sm:px-6'>
            <div 
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="200"
              data-aos-offset="100" 
              className='inline-block mb-4 sm:mb-6 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm'
            >
              <span className='text-xs sm:text-sm font-medium text-gray-300'>Premium Tech Education</span>
            </div>
            <h1 
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="300"
              data-aos-offset="100"
              className='text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white tracking-tight leading-[1.1] mb-4 sm:mb-6'
            >
              Master the Skills <br />
              <span className='bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent'>
                That Matter
              </span>
            </h1>
            <p 
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="300"
              data-aos-offset="100" 
              className='text-base sm:text-lg md:text-xl text-gray-400 max-w-2xl mb-6 sm:mb-8 leading-relaxed'
            >
              Explore our curated collection of industry-leading courses designed to accelerate your career in technology.
            </p>
            <div 
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="300"
              data-aos-offset="100" 
              className='flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500'
            >
              <span className='flex items-center gap-2'>
                <div className='w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse'></div>
                Scroll to explore
              </span>
              <span>→</span>
            </div>
          </div>
        </section>

        <section className='text-white w-full bg-black relative pb-20'>
          {courses.map((course, i) => {
            const targetScale = 1 - (courses.length - i) * 0.05;
            return (
              <Card
                key={`c_${i}`}
                i={i}
                course={course}
                progress={scrollYProgress}
                range={[i * 0.25, 1]}
                targetScale={targetScale}
                onViewMore={() => setSelectedCourse(course)}
              />
            );
          })}
        </section>

        {/* Course Detail Modal */}
        <CourseDetailModal 
          course={selectedCourse} 
          onClose={() => setSelectedCourse(null)} 
        />
      </main>
    </ReactLenis>
  );
}

interface CardProps {
  i: number;
  course: any;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
  onViewMore: () => void;
}

export const Card: React.FC<CardProps> = ({
  i,
  course,
  progress,
  range,
  targetScale,
  onViewMore,
}) => {
  const container = useRef(null);
  // const navigate = useNavigate(); // Uncomment if using React Router
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start end', 'start start'],
  });

  const scale = useTransform(progress, range, [1, targetScale]);

  const handleApplyNow = () => {
    // Navigate to application page
    // navigate('/apply', { state: { course: course.title } }); // React Router
    window.location.href = '/apply'; // Plain JavaScript redirect
  };

  return (
    <div
      ref={container}
      className='h-screen flex items-center justify-center sticky top-0 px-4 sm:px-6'
    >
      <motion.div
        style={{
          backgroundColor: course.color,
          scale,
          top: `calc(-5vh + ${i * 25}px)`,
        }}
        className='flex flex-col relative -top-[25%] sm:-top-[20%] lg:-top-[25%] w-full max-w-6xl h-[480px] sm:h-[450px] lg:h-[480px] rounded-2xl sm:rounded-3xl border border-white/10 backdrop-blur-xl shadow-2xl origin-top overflow-hidden'
      >
        {/* Accent gradient overlay */}
        <div 
          className='absolute inset-0 opacity-5'
          style={{
            background: `radial-gradient(circle at top right, ${course.accent}, transparent 70%)`
          }}
        ></div>

        <div className='relative z-10 p-6 sm:p-8 md:p-9 lg:p-10 h-full flex flex-col'>
          {/* Header */}
          <div className='flex flex-col sm:flex-row items-start justify-between mb-5 sm:mb-6 gap-3 min-h-[60px] sm:min-h-11'>
            <div className='flex items-start gap-2 sm:gap-3 flex-1 w-full sm:w-auto'>
              <div 
                className='w-1 h-10 sm:h-12 rounded-full shrink-0 mt-1'
                style={{ backgroundColor: course.accent }}
              ></div>
              <h2 className='text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight'>
                {course.title}
              </h2>
            </div>
            <div className='flex gap-2 shrink-0 ml-auto sm:ml-0'>
              <span className='px-3 py-1.5 sm:px-4 sm:py-2 bg-white/5 border border-white/10 rounded-full text-xs sm:text-sm font-medium text-gray-300 backdrop-blur-sm whitespace-nowrap'>
                {course.duration}
              </span>
              <span 
                className='px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-semibold backdrop-blur-sm whitespace-nowrap'
                style={{ 
                  backgroundColor: `${course.accent}20`,
                  color: course.accent,
                  border: `1px solid ${course.accent}40`
                }}
              >
                {course.level}
              </span>
            </div>
          </div>

          {/* Content - with flex-1 to take available space */}
          <div className='flex flex-col lg:flex-row gap-5 sm:gap-6 lg:gap-8 flex-1 min-h-0'>
            {/* Left column */}
            <div className='w-full lg:w-[48%] flex flex-col'>
              <p className='text-sm sm:text-base lg:text-lg text-gray-300 leading-relaxed mb-4 sm:mb-5 shrink-0'>
                {course.description}
              </p>
              
              <div className='grid grid-cols-2 gap-3 sm:gap-4 shrink-0 mb-auto'>
                <div className='flex items-center gap-2 text-gray-400'>
                  <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                  </svg>
                  <span className='text-xs sm:text-sm'>Lifetime access</span>
                </div>
                <div className='flex items-center gap-2 text-gray-400'>
                  <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                  </svg>
                  <span className='text-xs sm:text-sm'>Certification</span>
                </div>
                <div className='flex items-center gap-2 text-gray-400'>
                  <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                  </svg>
                  <span className='text-xs sm:text-sm'>Expert support</span>
                </div>
                <div className='flex items-center gap-2 text-gray-400'>
                  <svg className='w-5 h-5 shrink-0' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                  </svg>
                  <span className='text-xs sm:text-sm'>Real projects</span>
                </div>
              </div>

              {/* Action Buttons - positioned at absolute bottom */}
              <div className='flex flex-col sm:flex-row gap-2 sm:gap-3 mt-5 shrink-0'>
                <button
                  onClick={handleApplyNow}
                  className='flex-1 px-5 py-3 rounded-xl font-semibold text-sm text-white transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center gap-2'
                  style={{
                    backgroundColor: course.accent,
                    boxShadow: `0 10px 40px -10px ${course.accent}80`
                  }}
                >
                  Apply Now
                  <svg width='16' height='16' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 7l5 5m0 0l-5 5m5-5H6' />
                  </svg>
                </button>
                <button
                  onClick={onViewMore}
                  className='flex-1 px-5 py-3 bg-white/5 border border-white/10 rounded-xl font-medium text-sm text-gray-300 hover:bg-white/10 transition-all duration-300 backdrop-blur-sm'
                >
                  View Details
                </button>
              </div>
            </div>

            {/* Right column - Image */}
            <div className='w-full lg:w-[52%] relative rounded-xl overflow-hidden border border-white/10 bg-black/20 h-48 sm:h-56 lg:h-full min-h-[200px]'>
              <img 
                src={course.link} 
                alt={course.title} 
                className='w-full h-full object-cover'
                loading='lazy'
              />
              {/* Image overlay */}
              <div className='absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent'></div>
              
              {/* Category badge on image */}
              <div className='absolute top-3 right-3'>
                <div 
                  className='px-3 py-1.5 rounded-lg backdrop-blur-md font-semibold text-xs'
                  style={{
                    backgroundColor: `${course.accent}30`,
                    color: '#fff',
                    border: `1px solid ${course.accent}60`
                  }}
                >
                  {course.level}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Modal Component with Improved Close Button and No Exit Animation
function CourseDetailModal({ course, onClose }: { course: any; onClose: () => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (course) {
      // Save current scroll position
      const scrollY = window.scrollY;
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';

      return () => {
        // Restore body scroll
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [course]);

  if (!course) return null;

  const handleApplyNow = () => {
    window.location.href = '/apply';
  };

  // Instant close without animation
  const handleClose = () => {
    onClose();
  };

  // Prevent wheel event from bubbling
  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const element = scrollRef.current;
    if (element) {
      const { scrollTop, scrollHeight, clientHeight } = element;
      const isAtTop = scrollTop === 0;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;

      // Prevent default if we're scrolling within bounds
      if ((e.deltaY < 0 && !isAtTop) || (e.deltaY > 0 && !isAtBottom)) {
        e.preventDefault();
      }
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0 }}
        onClick={handleClose}
        onWheel={(e) => e.stopPropagation()}
        className='fixed inset-0 bg-black/90 backdrop-blur-sm z-9999 flex items-center justify-center p-4'
      >
        <motion.div
          key="modal-content"
          ref={modalRef}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0 }}
          onClick={(e) => e.stopPropagation()}
          onWheel={handleWheel}
          className='bg-black border border-white/10 rounded-3xl max-w-3xl w-full h-[85vh] flex flex-col overflow-hidden relative'
        >
          {/* Improved Close Button - Top Right Corner */}
          <button
            onClick={handleClose}
            className='absolute top-4 right-4 z-50 p-3 bg-red-500/20 hover:bg-red-500 border border-red-500/50 hover:border-red-500 rounded-xl transition-all duration-200 group backdrop-blur-xl shadow-lg'
            aria-label='Close modal'
          >
            <svg 
              width='24' 
              height='24' 
              fill='none' 
              stroke='currentColor' 
              viewBox='0 0 24 24'
              className='text-red-400 group-hover:text-white transition-colors'
              strokeWidth={2.5}
            >
              <path strokeLinecap='round' strokeLinejoin='round' d='M6 18L18 6M6 6l12 12' />
            </svg>
          </button>

          {/* Fixed Header */}
          <div className='shrink-0 bg-black/95 backdrop-blur-xl border-b border-white/10 p-6 sm:p-8 pr-16'>
            <div className='flex items-start gap-3 flex-1 min-w-0'>
              <div 
                className='w-1.5 h-16 rounded-full shrink-0'
                style={{ backgroundColor: course.accent }}
              ></div>
              <div className='flex-1 min-w-0'>
                <h2 className='text-3xl sm:text-4xl font-bold text-white mb-2 wrap-break-word'>
                  {course.title}
                </h2>
                <div className='flex flex-wrap gap-3 text-sm text-gray-400'>
                  <span className='flex items-center gap-1'>
                    <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
                      <path d='M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z' />
                    </svg>
                    {course.instructor}
                  </span>
                  <span className='flex items-center gap-1'>
                    <svg className='w-4 h-4' fill='currentColor' viewBox='0 0 20 20'>
                      <path d='M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z' />
                    </svg>
                    {course.students} students
                  </span>
                  <span className='flex items-center gap-1'>
                    <svg className='w-4 h-4 text-yellow-500' fill='currentColor' viewBox='0 0 20 20'>
                      <path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z' />
                    </svg>
                    {course.rating}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div 
            ref={scrollRef}
            className='flex-1 overflow-y-scroll overflow-x-hidden p-6 sm:p-8 space-y-8'
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            {/* Description */}
            <div>
              <h3 className='text-xl font-bold mb-3 text-white'>About This Course</h3>
              <p className='text-gray-300 leading-relaxed'>
                {course.detailedDescription}
              </p>
            </div>

            {/* Course Info Grid */}
            <div className='grid sm:grid-cols-3 gap-4'>
              <div className='p-4 rounded-xl bg-white/5 border border-white/10'>
                <div className='text-2xl mb-1' style={{ color: course.accent }}>⏱️</div>
                <div className='text-sm text-gray-400'>Duration</div>
                <div className='text-lg font-semibold text-white'>{course.duration}</div>
              </div>
              <div className='p-4 rounded-xl bg-white/5 border border-white/10'>
                <div className='text-2xl mb-1' style={{ color: course.accent }}>📊</div>
                <div className='text-sm text-gray-400'>Level</div>
                <div className='text-lg font-semibold text-white'>{course.level}</div>
              </div>
              <div className='p-4 rounded-xl bg-white/5 border border-white/10'>
                <div className='text-2xl mb-1' style={{ color: course.accent }}>🎓</div>
                <div className='text-sm text-gray-400'>Certificate</div>
                <div className='text-lg font-semibold text-white'>Included</div>
              </div>
            </div>

            {/* What You'll Learn */}
            <div>
              <h3 className='text-xl font-bold mb-4 text-white'>What You'll Learn</h3>
              <div className='space-y-2'>
                {course.modules.map((module: string, index: number) => (
                  <div 
                    key={index}
                    className='flex items-start gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors'
                  >
                    <svg 
                      className='w-5 h-5 shrink-0 mt-0.5' 
                      style={{ color: course.accent }} 
                      fill='none' 
                      stroke='currentColor' 
                      viewBox='0 0 24 24'
                    >
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                    </svg>
                    <span className='text-gray-300'>{module}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Extra content */}
            <div>
              <h3 className='text-xl font-bold mb-3 text-white'>Course Benefits</h3>
              <div className='space-y-3 text-gray-300'>
                <p>✓ Learn at your own pace with lifetime access to course materials</p>
                <p>✓ Get personalized feedback from expert instructors</p>
                <p>✓ Join a community of like-minded learners</p>
                <p>✓ Build real-world projects for your portfolio</p>
                <p>✓ Receive an industry-recognized certificate upon completion</p>
              </div>
            </div>

            {/* Requirements */}
            <div>
              <h3 className='text-xl font-bold mb-3 text-white'>Requirements</h3>
              <div className='space-y-2 text-gray-300'>
                <p>• Basic understanding of programming concepts</p>
                <p>• A computer with internet connection</p>
                <p>• Willingness to learn and practice regularly</p>
                <p>• Dedication to complete the course</p>
              </div>
            </div>
          </div>

          {/* Fixed Footer */}
          <div className='shrink-0 border-t border-white/10 p-6 sm:p-8 bg-black/95 backdrop-blur-xl'>
            <div className='flex flex-col sm:flex-row gap-3'>
              <button
                onClick={handleApplyNow}
                className='flex-1 px-6 py-4 rounded-xl font-semibold text-base text-white transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center justify-center gap-2'
                style={{
                  backgroundColor: course.accent,
                  boxShadow: `0 10px 40px -10px ${course.accent}80`
                }}
              >
                Apply for This Course
                <svg width='18' height='18' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M13 7l5 5m0 0l-5 5m5-5H6' />
                </svg>
              </button>
              <button
                onClick={handleClose}
                className='px-6 py-4 bg-white/5 border border-white/10 rounded-xl font-medium text-base text-gray-300 hover:bg-white/10 transition-all backdrop-blur-sm'
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>

        {/* Custom Scrollbar Styles */}
        <style jsx>{`
          .overflow-y-scroll::-webkit-scrollbar {
            width: 8px;
          }
          .overflow-y-scroll::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 10px;
          }
          .overflow-y-scroll::-webkit-scrollbar-thumb {
            background: ${course?.accent || '#5196fd'};
            border-radius: 10px;
          }
          .overflow-y-scroll::-webkit-scrollbar-thumb:hover {
            background: ${course?.accent || '#5196fd'}dd;
          }
        `}</style>
      </motion.div>
    </AnimatePresence>
  );
}
