import { useState } from 'react';

interface StepProps {
  formData: any;
  updateFormData: (field: string, value: any) => void;
}

export default function DocumentsStep({ formData, updateFormData }: StepProps) {
  const [uploadedFiles, setUploadedFiles] = useState<{ [key: string]: File | null }>({
    photo: formData.photo || null,
    transcript: formData.transcript || null,
    idProof: formData.idProof || null,
  });

  const handleFileChange = (field: string, file: File | null) => {
    if (file) {
      // Validate file size (5MB for images, 10MB for documents)
      const maxSize = field === 'photo' ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxSize) {
        alert(`File size should not exceed ${field === 'photo' ? '5MB' : '10MB'}`);
        return;
      }

      setUploadedFiles(prev => ({ ...prev, [field]: file }));
      updateFormData(field, file);
    }
  };

  const removeFile = (field: string) => {
    setUploadedFiles(prev => ({ ...prev, [field]: null }));
    updateFormData(field, null);
  };

  const FileUploadBox = ({ 
    field, 
    label, 
    accept, 
    icon, 
    hint, 
    required 
  }: { 
    field: string; 
    label: string; 
    accept: string; 
    icon: JSX.Element; 
    hint: string;
    required?: boolean;
  }) => {
    const file = uploadedFiles[field as keyof typeof uploadedFiles];

    return (
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
        <div className="relative">
          <input
            type="file"
            accept={accept}
            onChange={(e) => handleFileChange(field, e.target.files?.[0] || null)}
            className="hidden"
            id={`${field}-upload`}
          />
          
          {file ? (
            // File uploaded - show preview
            <div className="flex items-center justify-between p-4 rounded-xl bg-green-500/10 border border-green-500/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{file.name}</p>
                  <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(2)} KB</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFile(field)}
                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ) : (
            // No file - show upload area
            <label
              htmlFor={`${field}-upload`}
              className="flex flex-col items-center justify-center w-full px-4 py-8 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-blue-500 transition-colors bg-white/5 hover:bg-white/10"
            >
              {icon}
              <p className="text-sm text-gray-400 mt-3">Click to upload {label.toLowerCase()}</p>
              <p className="text-xs text-gray-500 mt-1">{hint}</p>
            </label>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold mb-6">Upload Documents</h3>
      <p className="text-sm text-gray-400 mb-6">
        Please upload clear, legible copies of the following documents
      </p>
      
      <div className="space-y-6">
        <FileUploadBox
          field="photo"
          label="Passport Photo"
          accept="image/*"
          hint="PNG, JPG up to 5MB"
          required
          icon={
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />

        <FileUploadBox
          field="transcript"
          label="Academic Transcript"
          accept=".pdf,.doc,.docx"
          hint="PDF, DOC up to 10MB"
          icon={
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />

        <FileUploadBox
          field="idProof"
          label="ID Proof"
          accept=".pdf,image/*"
          hint="Passport, Driver's License, etc."
          required
          icon={
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
            </svg>
          }
        />
      </div>
    </div>
  );
}
