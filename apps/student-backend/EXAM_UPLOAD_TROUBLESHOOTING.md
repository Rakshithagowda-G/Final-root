## CRITICAL: Exam PDF Upload Troubleshooting Guide

### Current Issue
PDFs are not being uploaded to the server. The URL is generated but returns 404.

### Root Cause Analysis

The file `21CD71_FSD_Lab-1768314478673-493096736.pdf` should be at:
- **Expected path**: `c:\Users\ADMIN\project\apps\student-backend\uploads\exams\21CD71_FSD_Lab-1768314478673-493096736.pdf`
- **URL**: `http://localhost:3002/uploads/exams/21CD71_FSD_Lab-1768314478673-493096736.pdf`

But the file doesn't exist, meaning **the upload never completed**.

### Possible Causes

1. **Teacher Not Logged In**
   - The upload route requires `req.session.role === 'TEACHER'`
   - If the teacher session expired, upload will fail with 403

2. **Backend Server Not Restarted**
   - Changes to `app.js` require server restart
   - Run: `npm run dev` in student-backend directory

3. **CORS/Credentials Issue**
   - Upload uses `credentials: 'include'` to send session cookie
   - CORS must allow credentials from teacher dashboard origin

4. **Multer Configuration Issue**
   - File might be rejected by fileFilter (only PDF/DOCX allowed)
   - File might exceed 10MB limit

### Immediate Debugging Steps

#### Step 1: Check Backend Logs
When you click "Upload Question Paper", check the backend console for:
```
📤 Exam upload request received
   Session: { ... }
   Role: TEACHER
   Upload Type: exam
```

If you see `Role: undefined` → **Teacher is not logged in**
If you see nothing → **Request not reaching backend**

#### Step 2: Check Browser Console
Open DevTools → Network tab → Try upload again
Look for the `/api/upload/exam` request:
- **Status 403**: Not logged in
- **Status 400**: No file or invalid file
- **Status 500**: Server error
- **Status 200**: Upload succeeded (but file still missing?)

#### Step 3: Verify Teacher Login
1. Go to Teacher Dashboard
2. Open DevTools → Application → Cookies
3. Look for `connect.sid` cookie for `localhost:3002`
4. If missing → **Teacher needs to log in again**

#### Step 4: Check File Permissions
Run in student-backend directory:
```bash
node test_upload.js
```

This will test if the uploads directory is writable.

### Quick Fix Checklist

- [ ] Backend server is running (`npm run dev`)
- [ ] Teacher is logged in to Teacher Dashboard
- [ ] Session cookie exists in browser
- [ ] File is PDF format
- [ ] File is under 10MB
- [ ] CORS allows `http://localhost:5174` (teacher dashboard port)
- [ ] uploads/exams directory exists and is writable

### Manual Test

1. **Restart backend**:
   ```bash
   cd c:\Users\ADMIN\project\apps\student-backend
   npm run dev
   ```

2. **Login as teacher** in Teacher Dashboard

3. **Try upload again** and watch backend console

4. **If upload succeeds**, you should see:
   ```
   📄 File received: { filename: '...', path: '...' }
   ✅ File URL: http://localhost:3002/uploads/exams/...
   ```

5. **Verify file exists**:
   ```bash
   dir uploads\exams
   ```

### If Still Failing

The upload route might be returning success but not actually saving the file. Check:
1. Multer `storage` configuration in `config/upload.js`
2. File path resolution (Windows vs Unix paths)
3. Disk space availability

### Next Steps

Please:
1. **Restart the backend server**
2. **Ensure teacher is logged in**
3. **Try upload again**
4. **Share the backend console output** when you click upload
5. **Share the browser Network tab** for the upload request

This will help identify exactly where the upload is failing.
