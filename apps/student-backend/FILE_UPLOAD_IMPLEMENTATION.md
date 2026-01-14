# File Upload & Serving Implementation - Complete Guide

## Overview
Implemented a complete file upload and serving system to replace mock URLs with real file storage and delivery for the LMS application.

## What Was Implemented

### 1. Backend File Upload System

#### A. Multer Configuration (`config/upload.js`)
- **Storage Structure**:
  - `/uploads/assignments/` - Teacher assignment PDFs
  - `/uploads/submissions/` - Student submission PDFs
- **File Validation**:
  - Allowed types: PDF, DOC, DOCX
  - Max file size: 10MB
  - Automatic filename generation with timestamps
- **Security**: Type checking and size limits

#### B. Upload Routes (`routes/upload.routes.js`)
- **POST /api/upload/assignment** (Teachers only)
  - Requires `requireTeacherAuth` middleware
  - Returns: `{ success, data: { filename, originalName, size, fileUrl } }`
  
- **POST /api/upload/submission** (Students only)
  - Requires `requireStudentAuth` middleware
  - Returns: `{ success, data: { filename, originalName, size, fileUrl } }`

#### C. Static File Serving (`app.js`)
- Added: `app.use('/uploads', express.static(path.join(__dirname, 'uploads')))`
- Files accessible at: `http://localhost:3002/uploads/assignments/<filename>`
- Files accessible at: `http://localhost:3002/uploads/submissions/<filename>`

### 2. Frontend Updates

#### A. Teacher Dashboard (`teacher-dashboard`)
**File**: `src/pages/teacher/components/sections/AssignmentsPage.jsx`

**Before**:
```javascript
const uploadFile = async (file) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return `https://storage.example.com/assignments/${Date.now()}-${file.name}`;
};
```

**After**:
```javascript
const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploadType', 'assignment');

    const response = await api.post('/upload/assignment', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

    if (response.data.success) {
        return response.data.data.fileUrl;
    }
    throw new Error('File upload failed');
};
```

#### B. Student Dashboards (Primary, Middle School, University)
**Files Updated**:
- `studnet-primary/src/pages/AssignmentsPage.jsx`
- `student-middle-school/src/pages/AssignmentPage.jsx`
- `student-universiry/src/pages/AssignmentPage.jsx`

**Before**:
```javascript
const mockFileUrl = `https://storage.example.com/submissions/${Date.now()}-${file.name}`;
await submitAssignment(assignmentId, mockFileUrl, studentId);
```

**After**:
```javascript
const formData = new FormData();
formData.append('file', file);
formData.append('uploadType', 'submission');

const uploadResponse = await fetch('http://localhost:3002/api/upload/submission', {
    method: 'POST',
    body: formData,
    credentials: 'include'
});

const uploadData = await uploadResponse.json();
const fileUrl = uploadData.data.fileUrl;

await submitAssignment(assignmentId, fileUrl, studentId);
```

## How It Works

### Upload Flow

1. **User selects file** (PDF/DOCX)
2. **Frontend validates** file size (< 10MB)
3. **File uploaded** to `/api/upload/assignment` or `/api/upload/submission`
4. **Backend validates** file type and size
5. **File saved** to disk with unique filename
6. **URL returned**: `http://localhost:3002/uploads/assignments/filename-123456.pdf`
7. **URL saved** to database (Assignment or Submission model)

### View/Download Flow

1. **User clicks "View Document"**
2. **Link opens**: `http://localhost:3002/uploads/assignments/filename-123456.pdf`
3. **Express static middleware** serves the file
4. **Browser displays** PDF or downloads file

## File Structure

```
student-backend/
├── config/
│   └── upload.js           # Multer configuration
├── routes/
│   └── upload.routes.js    # Upload endpoints
├── uploads/                # File storage (gitignored)
│   ├── .gitignore
│   ├── assignments/        # Teacher PDFs
│   └── submissions/        # Student PDFs
└── app.js                  # Static file serving
```

## Security Features

✅ **Authentication Required**:
- Teachers must be logged in to upload assignments
- Students must be logged in to upload submissions

✅ **File Type Validation**:
- Only PDF, DOC, DOCX allowed
- MIME type and extension checking

✅ **Size Limits**:
- 10MB maximum file size
- Prevents server storage abuse

✅ **Session-Based Access**:
- All uploads require valid session cookies
- Cross-port session sharing enabled

## Environment Variables

Add to `.env` (optional):
```env
BASE_URL=http://localhost:3002
```

This allows easy switching to production URLs later (e.g., `https://api.yourdomain.com`).

## Migration from Mock URLs

### Before (Mock):
- URLs: `https://storage.example.com/...`
- Result: DNS_PROBE_FINISHED_NXDOMAIN
- No actual files stored

### After (Real):
- URLs: `http://localhost:3002/uploads/...`
- Result: Files open correctly in browser
- Files stored in `uploads/` directory

## Testing Checklist

### Teacher Upload
1. ✅ Login as teacher
2. ✅ Navigate to Assignments page
3. ✅ Upload a PDF assignment
4. ✅ Verify file appears in "Previously Uploaded Assignments"
5. ✅ Click "View Document" - PDF opens in new tab
6. ✅ Check `uploads/assignments/` folder - file exists

### Student Submission
1. ✅ Login as student
2. ✅ Navigate to Assignments page
3. ✅ Click "Submit Work" on an assignment
4. ✅ Upload a PDF submission
5. ✅ Verify submission status changes to "Submitted"
6. ✅ Check `uploads/submissions/` folder - file exists

### Teacher Review
1. ✅ Login as teacher
2. ✅ Click "View Submissions" on an assignment
3. ✅ See student submissions listed
4. ✅ Click download icon - student PDF opens
5. ✅ Verify correct file is displayed

## Future Enhancements

### Easy Cloud Migration
When ready to use S3/CDN, only modify `config/upload.js`:

```javascript
// Replace local storage with S3
import multerS3 from 'multer-s3';
import AWS from 'aws-sdk';

const s3 = new AWS.S3({
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET_KEY
});

const storage = multerS3({
    s3: s3,
    bucket: 'your-bucket-name',
    key: function (req, file, cb) {
        cb(null, `assignments/${Date.now()}-${file.originalname}`);
    }
});
```

No frontend changes needed!

### Additional Security
- Add virus scanning (ClamAV)
- Implement file encryption at rest
- Add watermarking for PDFs
- Track download analytics

## Troubleshooting

### Issue: "File upload failed"
**Solution**: Check backend logs, verify multer is installed

### Issue: "Cannot read uploads directory"
**Solution**: Ensure `uploads/` folder exists, check permissions

### Issue: "PDF doesn't open"
**Solution**: Verify file URL is correct, check CORS settings

### Issue: "File too large"
**Solution**: Increase limit in `config/upload.js` (currently 10MB)

## Summary

✅ **Replaced**: Mock URLs with real file storage
✅ **Implemented**: Secure file upload with validation
✅ **Enabled**: Static file serving for PDFs
✅ **Updated**: All dashboards (teacher + 3 student apps)
✅ **Result**: PDFs now open correctly in browser

No more `DNS_PROBE_FINISHED_NXDOMAIN` errors!
