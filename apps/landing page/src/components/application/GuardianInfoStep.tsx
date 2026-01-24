interface StepProps {
  formData: any;
  updateFormData: (field: string, value: any) => void;
}

export default function GuardianInfoStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold mb-6">Parent/Guardian Information</h3>
      <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 mb-6">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-blue-300">
            Parent/Guardian information is <strong>mandatory for school applications</strong> (Classes 1-12)
          </p>
        </div>
      </div>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Guardian Full Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.guardianName}
            onChange={(e) => updateFormData('guardianName', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter guardian full name"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Guardian Phone <span className="text-red-400">*</span>
            </label>
            <input
              type="tel"
              value={formData.guardianPhone}
              onChange={(e) => updateFormData('guardianPhone', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Guardian Email <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              value={formData.guardianEmail}
              onChange={(e) => updateFormData('guardianEmail', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="guardian@example.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Relationship to Student <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.guardianRelation}
            onChange={(e) => updateFormData('guardianRelation', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'right 0.5rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em',
              paddingRight: '2.5rem'
            }}
          >
            <option value="" className="bg-gray-900">Select relationship</option>
            <option value="father" className="bg-gray-900">Father</option>
            <option value="mother" className="bg-gray-900">Mother</option>
            <option value="legal-guardian" className="bg-gray-900">Legal Guardian</option>
            <option value="grandparent" className="bg-gray-900">Grandparent</option>
            <option value="aunt-uncle" className="bg-gray-900">Aunt/Uncle</option>
            <option value="other" className="bg-gray-900">Other (Please specify)</option>
          </select>
        </div>

        {/* Show custom relationship input if "other" is selected */}
        {formData.guardianRelation === 'other' && (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Please specify relationship <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.guardianRelationOther}
              onChange={(e) => updateFormData('guardianRelationOther', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter relationship to student"
            />
          </div>
        )}
      </div>
    </div>
  );
}
