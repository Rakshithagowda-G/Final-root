import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PersonalInfoStep from './PersonalInfoStep';
import ContactStep from './ContactStep';
import AddressStep from './AddressStep';
import EducationStep from './EducationStep';
import DocumentsStep from './DocumentsStep';
import GuardianInfoStep from './GuardianInfoStep';

interface ApplicationFormProps {
  category: string;
  onBack: () => void;
}

export default function ApplicationForm({ category, onBack }: ApplicationFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    genderOther: '',
    
    // Contact
    email: '',
    phone: '',
    referralSource: '', 
  referralSourceOther: '', 
    
    // Address
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    countryOther: '',
    
    // Education
    currentGrade: '',
    desiredGrade: '',
    previousSchool: '',
    universityProgram: '',
    degreeLevel: '',
    degreeLevelOther: '',
    
    // Documents
    photo: null,
    transcript: null,
    idProof: null,
    
    // Guardian
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    guardianRelation: '',
    guardianRelationOther: '',
  });

  // Determine if guardian info is required
  const isGuardianRequired = category === 'school';
  const totalSteps = isGuardianRequired ? 6 : 5;

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear errors when user starts typing
    setErrors([]);
    
    // Auto-save to localStorage
    const savedData = JSON.parse(localStorage.getItem('applicationDraft') || '{}');
    savedData[field] = value;
    localStorage.setItem('applicationDraft', JSON.stringify(savedData));
  };

  // Validate current step before proceeding
  const validateStep = (step: number): boolean => {
    const newErrors: string[] = [];

    switch (step) {
      case 1: // Personal Info
        if (!formData.firstName.trim()) newErrors.push('First name is required');
        if (!formData.lastName.trim()) newErrors.push('Last name is required');
        if (!formData.dateOfBirth) newErrors.push('Date of birth is required');
        if (!formData.gender) newErrors.push('Gender is required');
        if (formData.gender === 'other' && !formData.genderOther.trim()) {
          newErrors.push('Please specify gender');
        }
        break;

      case 2: // Contact
        if (!formData.email.trim()) {
          newErrors.push('Email is required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.push('Please enter a valid email');
        }
        if (!formData.phone.trim()) {
          newErrors.push('Phone number is required');
        } else if (!/^[\d\s\(\)\-\+]+$/.test(formData.phone)) {
          newErrors.push('Please enter a valid phone number');
        }
        if (!formData.referralSource) {
    newErrors.push('Please tell us how you found us');
  }
  if (formData.referralSource === 'other' && !formData.referralSourceOther.trim()) {
    newErrors.push('Please specify how you found us');
  }
        break;

      case 3: // Address
        if (!formData.address.trim()) newErrors.push('Address is required');
        if (!formData.city.trim()) newErrors.push('City is required');
        if (!formData.state.trim()) newErrors.push('State is required');
        if (!formData.zipCode.trim()) newErrors.push('ZIP code is required');
        if (!formData.country) newErrors.push('Country is required');
        if (formData.country === 'other' && !formData.countryOther.trim()) {
          newErrors.push('Please specify country');
        }
        break;

      case 4: // Education
        if (category === 'school') {
          if (!formData.currentGrade) newErrors.push('Current grade is required');
          if (!formData.desiredGrade) newErrors.push('Desired grade is required');
        } else {
          if (!formData.degreeLevel) newErrors.push('Degree level is required');
          if (formData.degreeLevel === 'other' && !formData.degreeLevelOther.trim()) {
            newErrors.push('Please specify degree level');
          }
          if (!formData.universityProgram.trim()) newErrors.push('Program/Major is required');
        }
        break;

      case 5: // Documents
        if (!formData.photo) newErrors.push('Passport photo is required');
        if (!formData.idProof) newErrors.push('ID proof is required');
        break;

      case 6: // Guardian (only if required)
        if (isGuardianRequired) {
          if (!formData.guardianName.trim()) newErrors.push('Guardian name is required');
          if (!formData.guardianPhone.trim()) {
            newErrors.push('Guardian phone is required');
          } else if (!/^[\d\s\(\)\-\+]+$/.test(formData.guardianPhone)) {
            newErrors.push('Please enter a valid guardian phone number');
          }
          if (!formData.guardianEmail.trim()) {
            newErrors.push('Guardian email is required');
          } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.guardianEmail)) {
            newErrors.push('Please enter a valid guardian email');
          }
          if (!formData.guardianRelation) newErrors.push('Relationship is required');
          if (formData.guardianRelation === 'other' && !formData.guardianRelationOther.trim()) {
            newErrors.push('Please specify relationship');
          }
        }
        break;
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1);
        setErrors([]);
      }
    } else {
      // Scroll to top to show errors
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // Validate final step
  if (!validateStep(currentStep)) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  setIsSubmitting(true);

  try {
    // ===================================================================
    // PREPARE DATA FOR BACKEND
    // ===================================================================
    // We use FormData (multipart/form-data) because we have file uploads
    const formDataToSend = new FormData();
    
    // Add basic information
    formDataToSend.append('category', category);
    formDataToSend.append('submittedAt', new Date().toISOString());
    
    // Personal Information
    formDataToSend.append('firstName', formData.firstName);
    formDataToSend.append('lastName', formData.lastName);
    formDataToSend.append('dateOfBirth', formData.dateOfBirth);
    formDataToSend.append('gender', formData.gender);
    if (formData.genderOther) {
      formDataToSend.append('genderOther', formData.genderOther);
    }
    
    // Contact Information
    formDataToSend.append('email', formData.email);
    formDataToSend.append('phone', formData.phone);
    formDataToSend.append('referralSource', formData.referralSource);
    if (formData.referralSourceOther) {
      formDataToSend.append('referralSourceOther', formData.referralSourceOther);
    }
    
    // Address Information
    formDataToSend.append('address', formData.address);
    formDataToSend.append('city', formData.city);
    formDataToSend.append('state', formData.state);
    formDataToSend.append('zipCode', formData.zipCode);
    formDataToSend.append('country', formData.country);
    if (formData.countryOther) {
      formDataToSend.append('countryOther', formData.countryOther);
    }
    
    // Education Information (conditional based on category)
    if (category === 'school') {
      if (formData.currentGrade) formDataToSend.append('currentGrade', formData.currentGrade);
      if (formData.desiredGrade) formDataToSend.append('desiredGrade', formData.desiredGrade);
      if (formData.previousSchool) formDataToSend.append('previousSchool', formData.previousSchool);
    } else {
      if (formData.universityProgram) formDataToSend.append('universityProgram', formData.universityProgram);
      if (formData.degreeLevel) formDataToSend.append('degreeLevel', formData.degreeLevel);
      if (formData.degreeLevelOther) formDataToSend.append('degreeLevelOther', formData.degreeLevelOther);
    }
    
    // Guardian Information (only for school category)
    if (isGuardianRequired) {
      if (formData.guardianName) formDataToSend.append('guardianName', formData.guardianName);
      if (formData.guardianPhone) formDataToSend.append('guardianPhone', formData.guardianPhone);
      if (formData.guardianEmail) formDataToSend.append('guardianEmail', formData.guardianEmail);
      if (formData.guardianRelation) formDataToSend.append('guardianRelation', formData.guardianRelation);
      if (formData.guardianRelationOther) formDataToSend.append('guardianRelationOther', formData.guardianRelationOther);
    }
    
    // File Uploads
    if (formData.photo) {
      formDataToSend.append('photo', formData.photo);
    }
    if (formData.transcript) {
      formDataToSend.append('transcript', formData.transcript);
    }
    if (formData.idProof) {
      formDataToSend.append('idProof', formData.idProof);
    }

    // ===================================================================
    // SEND TO BACKEND API
    // ===================================================================
    
    // TODO: BACKEND TEAM - Replace this URL with your actual API endpoint
    const API_ENDPOINT = 'YOUR_BACKEND_API_URL_HERE';
    
    console.log('✅ Form data prepared and ready to send to backend');
    console.log('📦 Data includes:', {
      textFields: 'firstName, lastName, email, etc.',
      files: 'photo, transcript, idProof',
      format: 'multipart/form-data'
    });
    
    // BACKEND TEAM: Once your API is ready, uncomment the code below
    // and replace YOUR_BACKEND_API_URL_HERE with your actual endpoint
    
    /*
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      body: formDataToSend,
      // DO NOT add Content-Type header - browser sets it automatically with correct boundary
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || 'Failed to submit application');
    }
    
    console.log('✅ Application submitted successfully:', result);
    */
    
    // ===================================================================
    // TEMPORARY: Simulate API call (remove this when backend is ready)
    // ===================================================================
    console.log('⚠️ SIMULATING API CALL - Backend API not connected yet');
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // ===================================================================
    // SUCCESS HANDLING
    // ===================================================================
    
    // Clear draft from localStorage
    localStorage.removeItem('applicationDraft');
    
    // Show success screen
    setIsSubmitting(false);
    setCurrentStep(totalSteps + 1);
    
  } catch (error) {
    console.error('❌ Submission error:', error);
    setErrors(['Failed to submit application. Please try again.']);
    setIsSubmitting(false);
  }
};


  // Success screen after submission
  if (currentStep === totalSteps + 1) {
    return (
      <div className="min-h-screen bg-black text-white pt-32 pb-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center"
          >
            <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
          
          <h2 className="text-4xl font-bold mb-4">Application Submitted!</h2>
          <p className="text-xl text-gray-400 mb-8">
            Thank you for your application. We'll review it and get back to you within 3-5 business days.
          </p>
          
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
            <p className="text-sm text-gray-400 mb-2">Application ID</p>
            <p className="text-2xl font-mono font-bold text-blue-400">
              APP-{Date.now().toString().slice(-8)}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.location.href = '/'}
              className="px-8 py-3 rounded-xl bg-linear-to-r from-blue-500 to-purple-500 text-white font-semibold hover:shadow-xl transition-all"
            >
              Back to Home
            </button>
            <button
              onClick={() => window.print()}
              className="px-8 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all"
            >
              Print Confirmation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderStep = () => {
    const stepProps = { formData, updateFormData };
    
    switch (currentStep) {
      case 1:
        return <PersonalInfoStep {...stepProps} />;
      case 2:
        return <ContactStep {...stepProps} />;
      case 3:
        return <AddressStep {...stepProps} />;
      case 4:
        return <EducationStep {...stepProps} category={category} />;
      case 5:
        return <DocumentsStep {...stepProps} />;
      case 6:
        return <GuardianInfoStep {...stepProps} />;
      default:
        return null;
    }
  };

  const getStepLabel = (step: number) => {
    const labels: Record<number, string> = {
      1: 'Personal',
      2: 'Contact',
      3: 'Address',
      4: 'Education',
      5: 'Documents',
      6: 'Guardian'
    };
    return labels[step] || '';
  };

  return (
    <div className="min-h-screen bg-black text-white pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Categories
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl"
        >
          {/* Error Messages */}
          {errors.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
            >
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-red-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p className="font-semibold text-red-400 mb-2">Please fix the following errors:</p>
                  <ul className="space-y-1">
                    {errors.map((error, index) => (
                      <li key={index} className="text-sm text-red-300">• {error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-gray-400">
                Step {currentStep} of {totalSteps}
              </span>
              <span className="text-sm text-gray-400">
                {Math.round((currentStep / totalSteps) * 100)}% Complete
              </span>
            </div>
            
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-linear-to-r from-blue-500 via-purple-500 to-pink-500"
                initial={{ width: 0 }}
                animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* Step Indicators */}
            <div className="flex justify-between mt-6">
              {Array.from({ length: totalSteps }).map((_, index) => (
                <div
                  key={index}
                  className={`flex flex-col items-center ${
                    index + 1 <= currentStep ? 'text-white' : 'text-gray-600'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold mb-2 transition-all ${
                      index + 1 < currentStep
                        ? 'bg-green-500'
                        : index + 1 === currentStep
                        ? 'bg-blue-500 ring-4 ring-blue-500/30'
                        : 'bg-white/10'
                    }`}
                  >
                    {index + 1 < currentStep ? '✓' : index + 1}
                  </div>
                  <span className="text-xs hidden sm:block">
                    {getStepLabel(index + 1)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Form Steps */}
          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 gap-4">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              {currentStep === totalSteps ? (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 rounded-xl bg-linear-to-r from-blue-500 to-purple-500 text-white font-semibold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    'Submit Application'
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={nextStep}
                  className="px-8 py-3 rounded-xl bg-linear-to-r from-blue-500 to-purple-500 text-white font-semibold hover:shadow-xl transition-all"
                >
                  Next Step
                </button>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
