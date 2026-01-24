interface StepProps {
  formData: any;
  updateFormData: (field: string, value: any) => void;
}

export default function AddressStep({ formData, updateFormData }: StepProps) {
  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold mb-6">Address Details</h3>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Street Address <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => updateFormData('address', e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="123 Main Street, Apt 4B"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              City <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => updateFormData('city', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="City"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              State/Province <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.state}
              onChange={(e) => updateFormData('state', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="State"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              ZIP/Postal Code <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.zipCode}
              onChange={(e) => updateFormData('zipCode', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="12345"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Country <span className="text-red-400">*</span>
            </label>
            <select
              value={formData.country}
              onChange={(e) => updateFormData('country', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem'
              }}
            >
              <option value="" className="bg-gray-900">Select country</option>
              <option value="US" className="bg-gray-900">United States</option>
              <option value="CA" className="bg-gray-900">Canada</option>
              <option value="GB" className="bg-gray-900">United Kingdom</option>
              <option value="IN" className="bg-gray-900">India</option>
              <option value="AU" className="bg-gray-900">Australia</option>
              <option value="DE" className="bg-gray-900">Germany</option>
              <option value="FR" className="bg-gray-900">France</option>
              <option value="JP" className="bg-gray-900">Japan</option>
              <option value="CN" className="bg-gray-900">China</option>
              <option value="BR" className="bg-gray-900">Brazil</option>
              <option value="other" className="bg-gray-900">Other (Please specify)</option>
            </select>
          </div>

          {/* Show custom country input if "other" is selected */}
          {formData.country === 'other' && (
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Please specify country <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={formData.countryOther}
                onChange={(e) => updateFormData('countryOther', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your country"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
