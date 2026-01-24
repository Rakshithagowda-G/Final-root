// src/pages/CareersPage.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  GraduationCap, 
  BookOpen, 
  Users, 
  Award, 
  ChevronRight, 
  X,
  Clock,
  DollarSign,
  Heart,
  Lightbulb,
  Globe,
  TrendingUp,
  CheckCircle,
  Briefcase,
  Home,
  Zap
} from 'lucide-react';

export function CareersPage() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const roles = [
    {
      id: 'elementary',
      title: 'Elementary Teacher',
      subtitle: 'Classes 1-5',
      description: 'Shape young minds in their formative years with engaging, foundational learning experiences.',
      icon: <BookOpen className="w-8 h-8" />,
      accent: '#5196fd',
      subjects: ['Mathematics', 'Science', 'English', 'Social Studies', 'Arts'],
      requirements: ['Bachelor\'s in Education', '2+ years experience', 'Child psychology knowledge'],
      openings: 12
    },
    {
      id: 'middle-school',
      title: 'Middle School Teacher',
      subtitle: 'Classes 6-8',
      description: 'Guide students through critical developmental years with subject-specific expertise.',
      icon: <Users className="w-8 h-8" />,
      accent: '#8f89ff',
      subjects: ['Mathematics', 'Science', 'English', 'Social Studies', 'Languages'],
      requirements: ['Bachelor\'s in subject area', '3+ years experience', 'Classroom management skills'],
      openings: 8
    },
    {
      id: 'high-school',
      title: 'High School Teacher',
      subtitle: 'Classes 9-12',
      description: 'Prepare students for higher education with advanced curriculum and mentorship.',
      icon: <GraduationCap className="w-8 h-8" />,
      accent: '#ec4899',
      subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Literature'],
      requirements: ['Master\'s degree preferred', '4+ years experience', 'Exam preparation expertise'],
      openings: 15
    },
    {
      id: 'university',
      title: 'University Instructor',
      subtitle: 'Undergraduate & Graduate',
      description: 'Teach specialized courses and conduct research at the university level.',
      icon: <Award className="w-8 h-8" />,
      accent: '#14b8a6',
      subjects: ['Engineering', 'Computer Science', 'Business', 'Data Science', 'AI/ML'],
      requirements: ['PhD or Master\'s required', 'Research publications', 'Industry experience'],
      openings: 6
    },
  ];

  const values = [
    {
      icon: <Heart className="w-6 h-6" />,
      title: 'Student-Centric',
      description: 'Every decision we make prioritizes student success and well-being',
      color: '#ec4899'
    },
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: 'Innovation',
      description: 'We embrace cutting-edge teaching methods and educational technology',
      color: '#8f89ff'
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Collaboration',
      description: 'Work with passionate educators in a supportive, team-oriented environment',
      color: '#5196fd'
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Growth',
      description: 'Continuous professional development and career advancement opportunities',
      color: '#14b8a6'
    },
  ];

  const benefits = [
    {
      icon: <DollarSign className="w-8 h-8" />,
      title: 'Competitive Salary',
      description: 'Industry-leading compensation packages with performance bonuses',
      features: ['Base salary above market rate', 'Annual performance bonuses', 'Merit-based raises']
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'Flexible Schedule',
      description: 'Work-life balance with flexible hours and remote teaching options',
      features: ['Choose your schedule', 'Remote teaching available', 'Paid time off']
    },
    {
      icon: <GraduationCap className="w-8 h-8" />,
      title: 'Professional Development',
      description: 'Invest in your growth with training, certifications, and conferences',
      features: ['Free certifications', 'Conference attendance', 'Skill development courses']
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: 'Health & Wellness',
      description: 'Comprehensive benefits package for you and your family',
      features: ['Medical insurance', 'Mental health support', 'Fitness programs']
    },
    {
      icon: <Home className="w-8 h-8" />,
      title: 'Modern Workspace',
      description: 'State-of-the-art facilities and cutting-edge teaching tools',
      features: ['Latest technology', 'Comfortable classrooms', 'Digital resources']
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: 'Global Community',
      description: 'Join a diverse, international network of educators',
      features: ['50+ countries', 'Cultural exchange programs', 'International conferences']
    },
  ];

  const stats = [
    { value: '2,500+', label: 'Active Teachers' },
    { value: '50+', label: 'Countries' },
    { value: '98%', label: 'Satisfaction Rate' },
    { value: '100K+', label: 'Students Taught' },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 sm:px-6 pt-20">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[64px_64px]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),transparent)]"></div>

        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <div
            data-aos="fade-up"
            data-aos-duration="800"
            data-aos-offset="100"
            className="inline-block mb-6"
          >
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
              <Briefcase className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium text-gray-300">We're Hiring Passionate Educators</span>
            </div>
          </div>

          <h1
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-delay="100"
            data-aos-offset="100"
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-6 leading-[1.1]"
          >
            Teach. Inspire.{' '}
            <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Transform.
            </span>
          </h1>

          <p
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-delay="200"
            data-aos-offset="100"
            className="text-xl sm:text-2xl text-gray-400 max-w-4xl mx-auto mb-12 leading-relaxed"
          >
            Join a global community of 2,500+ educators shaping the future of education. From elementary to university level, find your perfect teaching role.
          </p>

          <div
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-delay="300"
            data-aos-offset="100"
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <a
              href="#open-positions"
              className="px-8 py-4 rounded-xl font-semibold text-white bg-linear-to-r from-blue-500 to-purple-500 hover:scale-105 transition-all shadow-lg shadow-purple-500/50 flex items-center justify-center gap-2"
            >
              View Open Positions
              <ChevronRight className="w-5 h-5" />
            </a>
            <a
              href="#benefits"
              className="px-8 py-4 rounded-xl font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
            >
              Explore Benefits
            </a>
          </div>

          {/* Stats */}
          <div
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-delay="400"
            data-aos-offset="100"
            className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto"
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl sm:text-5xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div
          
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <div className="flex flex-col items-center gap-2 text-gray-500">
            <span className="text-sm">Scroll to explore</span>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <ChevronRight className="w-5 h-5 rotate-90" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Values Section */}
      <section className="py-20 px-4 sm:px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-offset="100"
              className="inline-block mb-4"
            >
              <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-sm font-medium text-gray-300">Our Culture</span>
              </div>
            </div>

            <h2
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="100"
              data-aos-offset="100"
              className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6"
            >
              What We{' '}
              <span className="bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Stand For
              </span>
            </h2>

            <p
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="200"
              data-aos-offset="100"
              className="text-xl text-gray-400 max-w-3xl mx-auto"
            >
              Our values guide everything we do, from curriculum design to student support
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div
                key={index}
                data-aos="fade-up"
                data-aos-duration="800"
                data-aos-delay={index * 100}
                data-aos-offset="100"
                className="group p-8 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-sm hover:border-white/20 transition-all"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${value.color}20`, color: value.color }}
                >
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                <p className="text-gray-400 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 px-4 sm:px-6 bg-linear-to-b from-black to-black/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-offset="100"
              className="inline-block mb-4"
            >
              <div className="px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                <span className="text-sm font-medium text-gray-300">Perks & Benefits</span>
              </div>
            </div>

            <h2
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="100"
              data-aos-offset="100"
              className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6"
            >
              Why Teachers{' '}
              <span className="bg-linear-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Love Us
              </span>
            </h2>

            <p
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="200"
              data-aos-offset="100"
              className="text-xl text-gray-400 max-w-3xl mx-auto"
            >
              Comprehensive benefits designed to support your personal and professional growth
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                data-aos="fade-up"
                data-aos-duration="800"
                data-aos-delay={index * 100}
                data-aos-offset="100"
                className="group p-8 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-sm hover:border-white/20 transition-all"
              >
                <div className="w-16 h-16 rounded-xl bg-linear-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-6 text-blue-400 group-hover:scale-110 transition-transform">
                  {benefit.icon}
                </div>

                <h3 className="text-2xl font-bold mb-3">{benefit.title}</h3>
                <p className="text-gray-400 mb-6 leading-relaxed">{benefit.description}</p>

                <ul className="space-y-2">
                  {benefit.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-gray-300">
                      <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions Section */}
      <section id="open-positions" className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div
              data-aos="fade-up"
              data-aos-duration="800"
              data-aos-offset="100"
              className="inline-block mb-4"
            >
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-medium text-gray-300">41 Open Positions</span>
              </div>
            </div>

            <h2
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="100"
              data-aos-offset="100"
              className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6"
            >
              Find Your{' '}
              <span className="bg-linear-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Perfect Role
              </span>
            </h2>

            <p
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-delay="200"
              data-aos-offset="100"
              className="text-xl text-gray-400 max-w-3xl mx-auto"
            >
              Choose your teaching level and start making an impact today
            </p>
          </div>

          {/* Role Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            {roles.map((role, index) => (
              <div
                key={role.id}
                data-aos="fade-up"
                data-aos-duration="800"
                data-aos-delay={index * 100}
                data-aos-offset="100"
                onClick={() => setSelectedRole(role)}
                className="group relative p-8 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-sm hover:border-white/20 transition-all duration-300 cursor-pointer overflow-hidden"
              >
                {/* Background Gradient */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
                  style={{ background: `radial-gradient(circle at top right, ${role.accent}, transparent 70%)` }}
                />

                {/* Openings Badge */}
                <div className="absolute top-6 right-6">
                  <div 
                    className="px-3 py-1 rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: role.accent }}
                  >
                    {role.openings} Openings
                  </div>
                </div>

                <div className="relative z-10">
                  {/* Icon */}
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: `${role.accent}20`, color: role.accent }}
                  >
                    {role.icon}
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl font-bold mb-2">{role.title}</h3>
                  <p className="text-sm font-medium mb-4" style={{ color: role.accent }}>
                    {role.subtitle}
                  </p>

                  {/* Description */}
                  <p className="text-gray-400 mb-6 leading-relaxed">{role.description}</p>

                  {/* Requirements */}
                  <div className="mb-6">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Requirements</p>
                    <ul className="space-y-2">
                      {role.requirements.map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-300">
                          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: role.accent }} />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Subjects */}
                  <div className="mb-6">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Subjects</p>
                    <div className="flex flex-wrap gap-2">
                      {role.subjects.slice(0, 4).map((subject) => (
                        <span
                          key={subject}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10"
                        >
                          {subject}
                        </span>
                      ))}
                      {role.subjects.length > 4 && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10">
                          +{role.subjects.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Apply Button */}
                  <button
                    className="w-full px-6 py-3 rounded-xl font-semibold text-white transition-all duration-300 group-hover:scale-105 flex items-center justify-center gap-2"
                    style={{
                      backgroundColor: role.accent,
                      boxShadow: `0 10px 40px -10px ${role.accent}80`
                    }}
                  >
                    Apply for this Position
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div
            data-aos="fade-up"
            data-aos-duration="1000"
            data-aos-offset="100"
            className="relative p-12 rounded-3xl border border-white/10 bg-linear-to-br from-blue-500/10 to-purple-500/10 backdrop-blur-sm overflow-hidden text-center"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),transparent)]"></div>
            
            <div className="relative z-10">
              <h2 className="text-4xl sm:text-5xl font-bold mb-6">
                Ready to Make a{' '}
                <span className="bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Difference?
                </span>
              </h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Join our team of passionate educators and help shape the future of learning
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="#open-positions"
                  className="px-8 py-4 rounded-xl font-semibold text-white bg-linear-to-r from-blue-500 to-purple-500 hover:scale-105 transition-all shadow-lg"
                >
                  View All Positions
                </a>
                <a
                  href="mailto:careers@example.com"
                  className="px-8 py-4 rounded-xl font-semibold text-white bg-white/10 border border-white/20 hover:bg-white/20 transition-all"
                >
                  Contact HR Team
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Application Form Modal */}
      <AnimatePresence>
        {selectedRole && (
          <ApplicationForm
            role={selectedRole}
            onClose={() => {
              setSelectedRole(null);
              setCurrentStep(1);
            }}
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Application Form Component
function ApplicationForm({ role, onClose, currentStep, setCurrentStep }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    photo: null,
    nationalId: null,
    education: '',
    customEducation: '',
    experience: '',
    subjects: [],
    interestedClasses: [],
    availability: '',
    customAvailability: '',
    resume: null,
    coverLetter: '',
    references: '',
  });

  const [errors, setErrors] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalSteps = 3;

  const getClassOptions = () => {
    switch(role.id) {
      case 'elementary':
        return ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5'];
      case 'middle-school':
        return ['Class 6', 'Class 7', 'Class 8'];
      case 'high-school':
        return ['Class 9', 'Class 10', 'Class 11', 'Class 12'];
      case 'university':
        return ['Undergraduate Year 1', 'Undergraduate Year 2', 'Undergraduate Year 3', 'Undergraduate Year 4', 'Graduate/Masters', 'PhD'];
      default:
        return [];
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
      if (!formData.email.trim()) newErrors.email = 'Email is required';
      else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
      if (!formData.photo) newErrors.photo = 'Photo is required';
      if (!formData.nationalId) newErrors.nationalId = 'National ID is required';
    }

    if (step === 2) {
      if (!formData.education) newErrors.education = 'Education level is required';
      if (formData.education === 'other' && !formData.customEducation.trim()) {
        newErrors.customEducation = 'Please specify your education';
      }
      if (!formData.experience) newErrors.experience = 'Experience is required';
      if (formData.subjects.length === 0) newErrors.subjects = 'Select at least one subject';
      if (formData.interestedClasses.length === 0) newErrors.interestedClasses = 'Select at least one class level';
      if (!formData.availability) newErrors.availability = 'Availability is required';
      if (formData.availability === 'other' && !formData.customAvailability.trim()) {
        newErrors.customAvailability = 'Please specify your availability';
      }
    }

    if (step === 3) {
      if (!formData.resume) newErrors.resume = 'Resume is required';
      if (!formData.coverLetter.trim()) newErrors.coverLetter = 'Cover letter is required';
      if (formData.coverLetter.trim().length < 100) {
        newErrors.coverLetter = 'Cover letter must be at least 100 characters';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep(currentStep)) {
      return;
    }

    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsSubmitting(true);
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Form submitted:', formData);
      setIsSubmitting(false);
      setShowSuccessModal(true);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 backdrop-blur-sm z-70 flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-neutral-900 border border-white/10 rounded-2xl max-w-3xl w-full my-8 flex flex-col shadow-2xl"
          style={{ maxHeight: '90vh' }}
        >
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-2xl font-bold text-white">Apply for {role.title}</h2>
              <p className="text-sm text-gray-400">{role.subtitle} • {role.openings} positions available</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              disabled={isSubmitting}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="px-6 pt-6 shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Step {currentStep} of {totalSteps}</span>
              <span className="text-sm text-gray-400">{Math.round((currentStep / totalSteps) * 100)}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: role.accent }}
                initial={{ width: 0 }}
                animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
            {/* STEP 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Personal Information</h3>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.fullName ? 'border-red-500' : 'border-neutral-700'} text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent`}
                      placeholder="John Doe"
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({...formData, fullName: e.target.value});
                        if (errors.fullName) setErrors({...errors, fullName: null});
                      }}
                    />
                    {errors.fullName && <p className="text-red-400 text-sm mt-1">{errors.fullName}</p>}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.email ? 'border-red-500' : 'border-neutral-700'} text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent`}
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({...formData, email: e.target.value});
                        if (errors.email) setErrors({...errors, email: null});
                      }}
                    />
                    {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email}</p>}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.phone ? 'border-red-500' : 'border-neutral-700'} text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent`}
                      placeholder="+1 (555) 000-0000"
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({...formData, phone: e.target.value});
                        if (errors.phone) setErrors({...errors, phone: null});
                      }}
                    />
                    {errors.phone && <p className="text-red-400 text-sm mt-1">{errors.phone}</p>}
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.dateOfBirth ? 'border-red-500' : 'border-neutral-700'} text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent`}
                      value={formData.dateOfBirth}
                      onChange={(e) => {
                        setFormData({...formData, dateOfBirth: e.target.value});
                        if (errors.dateOfBirth) setErrors({...errors, dateOfBirth: null});
                      }}
                    />
                    {errors.dateOfBirth && <p className="text-red-400 text-sm mt-1">{errors.dateOfBirth}</p>}
                  </div>

                  {/* Photo Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Upload Photo *
                    </label>
                    <div className={`border-2 border-dashed ${errors.photo ? 'border-red-500' : 'border-neutral-700'} rounded-lg p-4 text-center hover:border-neutral-600 transition-colors cursor-pointer bg-neutral-800`}>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="photo-upload"
                        onChange={(e) => {
                          setFormData({...formData, photo: e.target.files[0]});
                          if (errors.photo) setErrors({...errors, photo: null});
                        }}
                      />
                      <label htmlFor="photo-upload" className="cursor-pointer">
                        <div className="mb-1">
                          <svg className="w-8 h-8 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <p className="text-white text-sm font-medium mb-1">Click to upload photo</p>
                        <p className="text-xs text-gray-400">JPG, PNG (Max 2MB)</p>
                        {formData.photo && (
                          <p className="mt-1 text-xs" style={{ color: role.accent }}>
                            ✓ {formData.photo.name}
                          </p>
                        )}
                      </label>
                    </div>
                    {errors.photo && <p className="text-red-400 text-sm mt-1">{errors.photo}</p>}
                  </div>

                  {/* National ID Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      National ID/Passport *
                    </label>
                    <div className={`border-2 border-dashed ${errors.nationalId ? 'border-red-500' : 'border-neutral-700'} rounded-lg p-4 text-center hover:border-neutral-600 transition-colors cursor-pointer bg-neutral-800`}>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="hidden"
                        id="nationalId-upload"
                        onChange={(e) => {
                          setFormData({...formData, nationalId: e.target.files[0]});
                          if (errors.nationalId) setErrors({...errors, nationalId: null});
                        }}
                      />
                      <label htmlFor="nationalId-upload" className="cursor-pointer">
                        <div className="mb-1">
                          <svg className="w-8 h-8 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                          </svg>
                        </div>
                        <p className="text-white text-sm font-medium mb-1">Click to upload ID</p>
                        <p className="text-xs text-gray-400">PDF, JPG, PNG (Max 5MB)</p>
                        {formData.nationalId && (
                          <p className="mt-1 text-xs" style={{ color: role.accent }}>
                            ✓ {formData.nationalId.name}
                          </p>
                        )}
                      </label>
                    </div>
                    {errors.nationalId && <p className="text-red-400 text-sm mt-1">{errors.nationalId}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Professional Information */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Professional Information</h3>
                
                {/* Education */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Highest Education *
                  </label>
                  <select
                    className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.education ? 'border-red-500' : 'border-neutral-700'} text-white focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent appearance-none cursor-pointer`}
                    value={formData.education}
                    onChange={(e) => {
                      setFormData({...formData, education: e.target.value});
                      if (errors.education) setErrors({...errors, education: null});
                    }}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23999' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                      paddingRight: '2.5rem'
                    }}
                  >
                    <option value="" className="bg-neutral-800">Select your education</option>
                    <option value="bachelors" className="bg-neutral-800">Bachelor's Degree</option>
                    <option value="masters" className="bg-neutral-800">Master's Degree</option>
                    <option value="phd" className="bg-neutral-800">PhD/Doctorate</option>
                    <option value="other" className="bg-neutral-800">Other (Please specify)</option>
                  </select>
                  {errors.education && <p className="text-red-400 text-sm mt-1">{errors.education}</p>}
                </div>

                {/* Custom Education Field */}
                {formData.education === 'other' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Specify Your Education *
                    </label>
                    <input
                      type="text"
                      className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.customEducation ? 'border-red-500' : 'border-neutral-700'} text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent`}
                      placeholder="e.g., Diploma in Education, Certificate Program"
                      value={formData.customEducation}
                      onChange={(e) => {
                        setFormData({...formData, customEducation: e.target.value});
                        if (errors.customEducation) setErrors({...errors, customEducation: null});
                      }}
                    />
                    {errors.customEducation && <p className="text-red-400 text-sm mt-1">{errors.customEducation}</p>}
                  </div>
                )}

                {/* Experience */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Years of Experience *
                  </label>
                  <select
                    className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.experience ? 'border-red-500' : 'border-neutral-700'} text-white focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent appearance-none cursor-pointer`}
                    value={formData.experience}
                    onChange={(e) => {
                      setFormData({...formData, experience: e.target.value});
                      if (errors.experience) setErrors({...errors, experience: null});
                    }}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23999' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                      paddingRight: '2.5rem'
                    }}
                  >
                    <option value="" className="bg-neutral-800">Select experience</option>
                    <option value="0-2" className="bg-neutral-800">0-2 years</option>
                    <option value="3-5" className="bg-neutral-800">3-5 years</option>
                    <option value="6-10" className="bg-neutral-800">6-10 years</option>
                    <option value="10+" className="bg-neutral-800">10+ years</option>
                  </select>
                  {errors.experience && <p className="text-red-400 text-sm mt-1">{errors.experience}</p>}
                </div>

                {/* Interested Classes */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Interested Class Levels * <span className="text-gray-500 text-xs">(Select all that apply)</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-neutral-800 border border-neutral-700">
                    {getClassOptions().map((classLevel) => (
                      <label
                        key={classLevel}
                        className="flex items-center gap-2 p-2 rounded-lg hover:bg-neutral-700 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded"
                          style={{ accentColor: role.accent }}
                          checked={formData.interestedClasses.includes(classLevel)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({...formData, interestedClasses: [...formData.interestedClasses, classLevel]});
                            } else {
                              setFormData({...formData, interestedClasses: formData.interestedClasses.filter(c => c !== classLevel)});
                            }
                            if (errors.interestedClasses) setErrors({...errors, interestedClasses: null});
                          }}
                        />
                        <span className="text-white text-sm">{classLevel}</span>
                      </label>
                    ))}
                  </div>
                  {errors.interestedClasses && <p className="text-red-400 text-sm mt-1">{errors.interestedClasses}</p>}
                </div>

                {/* Subjects */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Subjects You Can Teach * <span className="text-gray-500 text-xs">(Select all that apply)</span>
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {role.subjects.map((subject) => (
                      <label
                        key={subject}
                        className="flex items-center gap-3 p-3 rounded-lg bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          className="w-5 h-5 rounded"
                          style={{ accentColor: role.accent }}
                          checked={formData.subjects.includes(subject)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({...formData, subjects: [...formData.subjects, subject]});
                            } else {
                              setFormData({...formData, subjects: formData.subjects.filter(s => s !== subject)});
                            }
                            if (errors.subjects) setErrors({...errors, subjects: null});
                          }}
                        />
                        <span className="text-white">{subject}</span>
                      </label>
                    ))}
                  </div>
                  {errors.subjects && <p className="text-red-400 text-sm mt-1">{errors.subjects}</p>}
                </div>

                {/* Availability */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Availability *
                  </label>
                  <select
                    className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.availability ? 'border-red-500' : 'border-neutral-700'} text-white focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent appearance-none cursor-pointer`}
                    value={formData.availability}
                    onChange={(e) => {
                      setFormData({...formData, availability: e.target.value});
                      if (errors.availability) setErrors({...errors, availability: null});
                    }}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23999' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                      paddingRight: '2.5rem'
                    }}
                  >
                    <option value="" className="bg-neutral-800">Select availability</option>
                    <option value="immediate" className="bg-neutral-800">Immediate</option>
                    <option value="2-weeks" className="bg-neutral-800">Within 2 weeks</option>
                    <option value="1-month" className="bg-neutral-800">Within 1 month</option>
                    <option value="flexible" className="bg-neutral-800">Flexible</option>
                    <option value="other" className="bg-neutral-800">Other (Please specify)</option>
                  </select>
                  {errors.availability && <p className="text-red-400 text-sm mt-1">{errors.availability}</p>}
                </div>

                {/* Custom Availability Field */}
                {formData.availability === 'other' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Specify Your Availability *
                    </label>
                    <input
                      type="text"
                      className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.customAvailability ? 'border-red-500' : 'border-neutral-700'} text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent`}
                      placeholder="e.g., After 3 months, Part-time only"
                      value={formData.customAvailability}
                      onChange={(e) => {
                        setFormData({...formData, customAvailability: e.target.value});
                        if (errors.customAvailability) setErrors({...errors, customAvailability: null});
                      }}
                    />
                    {errors.customAvailability && <p className="text-red-400 text-sm mt-1">{errors.customAvailability}</p>}
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: Additional Information */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white mb-4">Additional Information</h3>
                
                {/* Resume Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Upload Resume/CV *
                  </label>
                  <div className={`border-2 border-dashed ${errors.resume ? 'border-red-500' : 'border-neutral-700'} rounded-lg p-8 text-center hover:border-neutral-600 transition-colors cursor-pointer bg-neutral-800`}>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      id="resume-upload"
                      onChange={(e) => {
                        setFormData({...formData, resume: e.target.files[0]});
                        if (errors.resume) setErrors({...errors, resume: null});
                      }}
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer">
                      <div className="mb-2">
                        <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                      <p className="text-white font-medium mb-1">Click to upload resume</p>
                      <p className="text-sm text-gray-400">PDF, DOC, DOCX (Max 5MB)</p>
                      {formData.resume && (
                        <p className="mt-2 text-sm font-medium" style={{ color: role.accent }}>
                          ✓ {formData.resume.name}
                        </p>
                      )}
                    </label>
                  </div>
                  {errors.resume && <p className="text-red-400 text-sm mt-1">{errors.resume}</p>}
                </div>

                {/* Cover Letter */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cover Letter * <span className="text-gray-500 text-xs">(Minimum 100 characters)</span>
                  </label>
                  <textarea
                    rows={8}
                    className={`w-full px-4 py-3 rounded-lg bg-neutral-800 border ${errors.coverLetter ? 'border-red-500' : 'border-neutral-700'} text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent resize-none`}
                    placeholder="Tell us why you're passionate about teaching and why you'd be a great fit for this role...

• What motivates you to teach?
• What's your teaching philosophy?
• Why are you interested in this specific position?
• What unique qualities would you bring to our team?"
                    value={formData.coverLetter}
                    onChange={(e) => {
                      setFormData({...formData, coverLetter: e.target.value});
                      if (errors.coverLetter) setErrors({...errors, coverLetter: null});
                    }}
                  />
                  <div className="flex justify-between items-center mt-1">
                    <div>
                      {errors.coverLetter && <p className="text-red-400 text-sm">{errors.coverLetter}</p>}
                    </div>
                    <p className="text-sm text-gray-500">
                      {formData.coverLetter.length}/100 characters
                    </p>
                  </div>
                </div>

                {/* References */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Professional References <span className="text-gray-500 text-xs">(Optional but recommended)</span>
                  </label>
                  <textarea
                    rows={5}
                    className="w-full px-4 py-3 rounded-lg bg-neutral-800 border border-neutral-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-transparent resize-none"
                    placeholder="Please provide contact information for 2-3 professional references:

Name:
Position:
Organization:
Email:
Phone:
Relationship:"
                    value={formData.references}
                    onChange={(e) => setFormData({...formData, references: e.target.value})}
                  />
                </div>
              </div>
            )}
          </form>

          {/* Footer */}
          <div className="p-6 border-t border-white/10 flex justify-between gap-4 shrink-0">
            <button
              type="button"
              onClick={currentStep > 1 ? handlePrevious : onClose}
              className="px-6 py-3 rounded-xl font-medium text-gray-300 bg-white/5 hover:bg-white/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {currentStep > 1 ? 'Previous' : 'Cancel'}
            </button>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{
                backgroundColor: role.accent,
                boxShadow: `0 10px 40px -10px ${role.accent}80`
              }}
            >
              {isSubmitting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </motion.div>
                  Submitting...
                </>
              ) : currentStep === totalSteps ? (
                <>
                  Submit Application
                  <CheckCircle className="w-5 h-5" />
                </>
              ) : (
                <>
                  Next Step
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-sm z-80 flex items-center justify-center p-4"
            onClick={handleCloseSuccess}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-neutral-900 border border-white/10 rounded-3xl max-w-md w-full p-8 text-center relative overflow-hidden"
            >
              {/* Background Animation */}
              <div className="absolute inset-0 overflow-hidden">
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 2, opacity: 0.1 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: role.accent }}
                />
              </div>

              {/* Success Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="relative z-10 mb-6"
              >
                <div 
                  className="w-20 h-20 mx-auto rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${role.accent}20` }}
                >
                  <motion.div
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                  >
                    <svg 
                      className="w-10 h-10"
                      style={{ color: role.accent }}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <motion.path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.4, duration: 0.4 }}
                      />
                    </svg>
                  </motion.div>
                </div>
              </motion.div>

              {/* Success Message */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="relative z-10"
              >
                <h3 className="text-3xl font-bold text-white mb-3">
                  Application Submitted!
                </h3>
                <p className="text-gray-400 mb-6 leading-relaxed">
                  Thank you for applying to the <span className="font-semibold text-white">{role.title}</span> position. 
                  We've received your application and will review it carefully.
                </p>

                {/* Application Details */}
                <div className="bg-white/5 rounded-xl p-4 mb-6 text-left">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${role.accent}20` }}>
                      <svg className="w-4 h-4" style={{ color: role.accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 mb-1">Applicant Name</p>
                      <p className="text-white font-medium">{formData.fullName}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${role.accent}20` }}>
                      <svg className="w-4 h-4" style={{ color: role.accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 mb-1">Email</p>
                      <p className="text-white font-medium break-all">{formData.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${role.accent}20` }}>
                      <svg className="w-4 h-4" style={{ color: role.accent }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 mb-1">Application ID</p>
                      <p className="text-white font-medium font-mono">
                        APP-{Math.random().toString(36).substr(2, 9).toUpperCase()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* What's Next */}
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6 text-left">
                  <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    What's Next?
                  </h4>
                  <ul className="space-y-2 text-sm text-gray-400">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 mt-0.5">•</span>
                      <span>Our HR team will review your application within 3-5 business days</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 mt-0.5">•</span>
                      <span>You'll receive a confirmation email at <span className="text-white font-medium">{formData.email}</span></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 mt-0.5">•</span>
                      <span>Shortlisted candidates will be contacted for an interview</span>
                    </li>
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleCloseSuccess}
                    className="flex-1 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105"
                    style={{
                      backgroundColor: role.accent,
                      boxShadow: `0 10px 40px -10px ${role.accent}80`
                    }}
                  >
                    Done
                  </button>
                  <button
                    onClick={() => {
                      handleCloseSuccess();
                      window.location.href = '/';
                    }}
                    className="flex-1 px-6 py-3 rounded-xl font-medium text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
                  >
                    Back to Home
                  </button>
                </div>

                {/* Footer Note */}
                <p className="text-xs text-gray-500 mt-6">
                  Need help? Contact us at <a href="mailto:careers@example.com" className="text-blue-400 hover:underline">careers@example.com</a>
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
