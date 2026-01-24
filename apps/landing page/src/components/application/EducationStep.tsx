interface StepProps {
  formData: any;
  updateFormData: (field: string, value: any) => void;
  category: string;
}

export default function EducationStep({ formData, updateFormData, category }: StepProps) {
  if (category === 'school') {
    return (
      <div className="space-y-6">
        <h3 className="text-2xl font-bold mb-6">Education Information</h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Current Grade <span className="text-red-400">*</span>
            </label>
            <select
              value={formData.currentGrade}
              onChange={(e) => updateFormData('currentGrade', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem'
              }}
            >
              <option value="" className="bg-gray-900">Select current grade</option>
              <option value="nursery" className="bg-gray-900">Nursery</option>
              <option value="kindergarten" className="bg-gray-900">Kindergarten</option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1} className="bg-gray-900">Grade {i + 1}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Applying for Grade <span className="text-red-400">*</span>
            </label>
            <select
              value={formData.desiredGrade}
              onChange={(e) => updateFormData('desiredGrade', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem'
              }}
            >
              <option value="" className="bg-gray-900">Select desired grade</option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1} className="bg-gray-900">Grade {i + 1}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Previous School Name
          </label>
          <input
            type="text"
            value={formData.previousSchool}
            onChange={(e) => updateFormData('previousSchool', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter previous school name (optional)"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold mb-6">Program Selection</h3>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Degree Level <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.degreeLevel}
            onChange={(e) => updateFormData('degreeLevel', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'right 0.5rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em',
              paddingRight: '2.5rem'
            }}
          >
            <option value="" className="bg-gray-900">Select degree level</option>
            <option value="associate" className="bg-gray-900">Associate Degree</option>
            <option value="bachelor" className="bg-gray-900">Bachelor's Degree</option>
            <option value="master" className="bg-gray-900">Master's Degree</option>
            <option value="phd" className="bg-gray-900">Ph.D.</option>
            <option value="certificate" className="bg-gray-900">Certificate Program</option>
            <option value="diploma" className="bg-gray-900">Diploma</option>
            <option value="other" className="bg-gray-900">Other (Please specify)</option>
          </select>
        </div>

        {/* Show custom degree input if "other" is selected */}
        {formData.degreeLevel === 'other' && (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Please specify degree level <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.degreeLevelOther}
              onChange={(e) => updateFormData('degreeLevelOther', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter degree level"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Program/Major <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.universityProgram}
            onChange={(e) => updateFormData('universityProgram', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Computer Science, Business Administration"
          />
        </div>
      </div>
    </div>
  );
}
