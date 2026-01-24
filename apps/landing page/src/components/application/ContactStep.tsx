interface StepProps {
  formData: any;
  updateFormData: (field: string, value: any) => void;
}

export default function ContactStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold mb-6">Contact Information</h3>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Email Address <span className="text-red-400">*</span>
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => updateFormData('email', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="student@example.com"
          />
          <p className="text-xs text-gray-500 mt-2">We'll send confirmation to this email</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Phone Number <span className="text-red-400">*</span>
          </label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => updateFormData('phone', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="+1 (555) 000-0000"
          />
        </div>

        {/* NEW FIELD: How did you find us? */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            How did you find us? <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.referralSource}
            onChange={(e) => updateFormData('referralSource', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'right 0.5rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em',
              paddingRight: '2.5rem'
            }}
          >
            <option value="" className="bg-gray-900">Select an option</option>
            <option value="search-engine" className="bg-gray-900">Search Engine (Google, Bing, etc.)</option>
            <option value="social-media" className="bg-gray-900">Social Media (Facebook, Instagram, LinkedIn)</option>
            <option value="friend-family" className="bg-gray-900">Friend or Family Recommendation</option>
            <option value="advertisement" className="bg-gray-900">Online Advertisement</option>
            <option value="blog-article" className="bg-gray-900">Blog or Article</option>
            <option value="youtube" className="bg-gray-900">YouTube</option>
            <option value="email" className="bg-gray-900">Email Newsletter</option>
            <option value="school-counselor" className="bg-gray-900">School Counselor</option>
            <option value="education-fair" className="bg-gray-900">Education Fair or Event</option>
            <option value="university-website" className="bg-gray-900">University/School Website</option>
            <option value="other" className="bg-gray-900">Other (Please specify)</option>
          </select>
          <p className="text-xs text-gray-500 mt-2">Help us understand how you discovered our programs</p>
        </div>

        {/* Show custom input if "other" is selected */}
        {formData.referralSource === 'other' && (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Please specify <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.referralSourceOther}
              onChange={(e) => updateFormData('referralSourceOther', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Tell us how you found us"
            />
          </div>
        )}
      </div>
    </div>
  );
}
