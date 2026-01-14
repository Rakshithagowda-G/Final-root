# Static File Serving Troubleshooting Guide

## Issue: "Cannot GET /uploads/submissions/filename.pdf"

### ✅ What We've Fixed

1. **Added fs import** to check directory existence
2. **Auto-create directories** on server startup
3. **Added logging middleware** to debug file requests
4. **Verified static serving configuration**

### 🔍 How to Diagnose

When you restart the server, you should see:
```
📁 Uploads directory: C:\Users\ADMIN\project\apps\student-backend\uploads
✅ Static files will be served from /uploads
```

When you try to access a file, you'll see:
```
📄 Static file request: /submissions/test.pdf
   Full path: C:\Users\ADMIN\project\apps\student-backend\uploads\submissions\test.pdf
   File exists: true
```

### 🛠️ Step-by-Step Fix

#### 1. Restart the Backend Server
```bash
cd c:\Users\ADMIN\project\apps\student-backend
# Stop the server (Ctrl+C)
npm run dev
```

#### 2. Check Console Output
Look for:
- ✅ "📁 Uploads directory: ..."
- ✅ "✅ Static files will be served from /uploads"

#### 3. Test File Access

**Method A: Direct Browser Test**
1. Open browser
2. Go to: `http://localhost:3002/uploads/submissions/`
3. You should see directory listing OR 404 (both mean static serving works)

**Method B: Upload a Test File**
1. Login as student
2. Upload an assignment
3. Check backend console for:
   ```
   📄 Static file request: /submissions/filename.pdf
   Full path: ...
   File exists: true
   ```

#### 4. Verify File Exists on Disk
```bash
cd c:\Users\ADMIN\project\apps\student-backend
dir uploads\submissions
```

You should see your uploaded PDF files.

### 🐛 Common Issues & Solutions

#### Issue 1: Directory Doesn't Exist
**Symptom**: Server logs show "⚠️  Creating uploads directory..."
**Solution**: ✅ Auto-fixed! Directories are created automatically now.

#### Issue 2: File Path Mismatch
**Symptom**: File exists but URL doesn't work
**Problem**: URL encoding issue (e.g., `%20` for spaces)
**Solution**: 
```javascript
// In upload.js, ensure filename has no spaces
const nameWithoutExt = path.basename(file.originalname, ext)
    .replace(/\s+/g, '-'); // Replace spaces with hyphens
```

#### Issue 3: Server Not Restarted
**Symptom**: Changes don't take effect
**Solution**: 
1. Stop server (Ctrl+C)
2. Start again: `npm run dev`
3. Nodemon should auto-restart, but manual restart ensures clean state

#### Issue 4: CORS Blocking File Access
**Symptom**: File loads in direct URL but not from frontend
**Solution**: Already configured! CORS allows all localhost ports.

### 📝 Test Checklist

- [ ] Server shows "📁 Uploads directory" on startup
- [ ] Server shows "✅ Static files will be served from /uploads"
- [ ] Uploading a file succeeds
- [ ] Backend logs show "📄 Static file request" when accessing file
- [ ] Backend logs show "File exists: true"
- [ ] File opens in browser at `http://localhost:3002/uploads/...`
- [ ] Teacher can view assignment PDFs
- [ ] Teacher can view student submission PDFs

### 🔗 Test URLs

After uploading files, these should work:

**Assignment PDF**:
```
http://localhost:3002/uploads/assignments/<filename>.pdf
```

**Submission PDF**:
```
http://localhost:3002/uploads/submissions/<filename>.pdf
```

### 📊 Expected Behavior

#### ✅ Success
```
Request: GET /uploads/submissions/test-123456.pdf
Console: 📄 Static file request: /submissions/test-123456.pdf
Console:    Full path: C:\...\uploads\submissions\test-123456.pdf
Console:    File exists: true
Response: 200 OK (PDF displays)
```

#### ❌ File Not Found
```
Request: GET /uploads/submissions/missing.pdf
Console: 📄 Static file request: /submissions/missing.pdf
Console:    Full path: C:\...\uploads\submissions\missing.pdf
Console:    File exists: false
Response: 404 Not Found
```

### 🚀 Quick Test Script

Run this to test static serving:
```bash
node test-static-files.js
```

Then open: `http://localhost:3003/test`

### 💡 Pro Tips

1. **Check File Permissions**: Ensure the uploads folder is writable
2. **Check Disk Space**: Ensure you have space for file uploads
3. **Check Antivirus**: Some antivirus software blocks file serving
4. **Use Absolute Paths**: Always use `path.join(__dirname, 'uploads')`
5. **Log Everything**: The logging middleware helps debug issues

### 🔄 If Still Not Working

1. **Delete uploads folder** and let it recreate:
   ```bash
   rmdir /s uploads
   # Restart server - it will recreate
   ```

2. **Check server.js** is using app.js:
   ```javascript
   import app from './app.js';
   app.listen(3002, ...);
   ```

3. **Verify no other middleware** is interfering:
   - Static serving must be BEFORE session middleware
   - Static serving must be BEFORE API routes

4. **Test with curl**:
   ```bash
   curl http://localhost:3002/uploads/submissions/test.pdf
   ```

### ✅ Final Verification

1. Upload a file as teacher
2. Note the returned fileUrl
3. Copy URL to browser
4. PDF should open
5. Backend console should show file request logs

If all steps pass, static file serving is working correctly! 🎉
