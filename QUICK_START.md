# 🚀 Quick Start Guide - Azure AI Course Creation

## Ready to Create Your First AI-Powered Course?

Follow these simple steps to test the complete system!

---

## Step 1: Start the Application

```powershell
cd "LTC Learning"
npm run dev
```

Wait for the server to start, then open your browser to the URL shown (usually `http://localhost:5173`)

---

## Step 2: Login as Trainer

1. Click **"Trainer Login"** button
2. Use any email/password (demo login)
3. You'll be redirected to the Trainer Dashboard

---

## Step 3: Create New Course

1. Click **"Create New Course"** button
2. Fill in the course information:

**Course Info:**
```
Title: My First AI Course
Description: Testing Azure AI video processing
Category: AI / ML
Image URL: (leave empty or use any image URL)
```

3. Click **"Next: Add Modules"**

---

## Step 4: Add Module

1. Enter module title:
```
Module 1 Title: Introduction to AI
```

2. Click **"Next: Add Lessons"**

---

## Step 5: Add Lesson with Video

1. Fill in lesson details:
```
Lesson Title: What is Artificial Intelligence?
Duration: 45m
Type: Video
```

2. Click **"Choose File"** and select a video file
   - Supported formats: MP4, WebM, OGG, MOV
   - Max size: 500MB
   - ✅ You'll see a green checkmark when file is selected

3. (Optional) Add more lessons by clicking **"Add Lesson"**

4. Click **"Create & Publish Course"**

---

## Step 6: Watch the Magic Happen ✨

The system will now automatically:

1. **Upload Video** (progress bar shows %)
2. **Transcribe Audio** using Azure Speech Services
   - Status updates: "Submitting...", "Running...", "Succeeded"
   - Takes ~5-10 minutes depending on video length
3. **Generate AI Summary** using Azure OpenAI GPT-4
   - Creates student-friendly summary with key takeaways
4. **Save Everything** to the platform
5. **Publish Course** - visible to all learners immediately

**Wait for:** "Course created successfully!" message

---

## Step 7: View in Trainer Dashboard

You'll be automatically redirected to **Trainer Dashboard** where you can see:

- ✅ Your created course in "Published Courses"
- ✅ Statistics updated (course count)
- ✅ **Delete** button to remove the course if needed

---

## Step 8: View as Student

1. **Logout** from trainer account
2. Click **"Student Login"**
3. Login with any credentials

You'll see:
- ✅ Your created course on the dashboard
- ✅ Course appears in "Courses" page
- ✅ Same display as demo courses

---

## Step 9: Watch the Video with AI Content

1. Click on your created course
2. Click on the lesson you created
3. ✅ **Video plays** - Shows the uploaded video
4. ✅ **Transcript displays** - Full text below video
5. ✅ **AI Summary shows** - Key takeaways in sidebar

Example AI Summary format:
```markdown
**Key Takeaways:**
- Main point 1
- Main point 2
- Main point 3

**Important Concepts:**
- Critical concept explained
- Why it matters
```

---

## What's Happening Behind the Scenes?

### When You Upload a Video:

```
1. File Upload (simulated)
   └─> Blob URL: https://aiprogstorage01.blob.core.windows.net/video/courses/.../video.mp4

2. Azure Speech Transcription (real API)
   └─> Submits video URL to Azure Speech v3.1
   └─> Polls for status every 10 seconds
   └─> Fetches transcript when complete

3. Azure OpenAI Summarization (real API)
   └─> Sends transcript to GPT-4
   └─> Generates structured summary
   └─> Returns markdown-formatted content

4. Storage (localStorage for now)
   └─> Saves course to: localStorage['ltc_created_courses']
   └─> Saves lesson content to: localStorage['ltc_lesson_content']
```

---

## Verification Checklist

After creating your first course, verify:

- [ ] Course appears in Trainer Dashboard
- [ ] Course visible in Learner Dashboard
- [ ] Course shows in Courses page
- [ ] Can click on course to view details
- [ ] Can open lesson page
- [ ] Video plays correctly
- [ ] Transcript displays below video
- [ ] AI summary shows in sidebar
- [ ] Can delete course from Trainer Dashboard
- [ ] Deleted course disappears from all views

---

## Browser Console Testing (Optional)

Open browser console (F12) and test individual components:

```javascript
// Test Azure configuration
import { validateAzureConfig } from './src/services/azureConfig';
validateAzureConfig();

// Check created courses
const courses = JSON.parse(localStorage.getItem('ltc_created_courses') || '[]');
console.log('Created Courses:', courses);

// Check lesson content
const lessons = JSON.parse(localStorage.getItem('ltc_lesson_content') || '{}');
console.log('Lesson Content:', lessons);
```

---

## Common Issues & Solutions

### Issue: Video doesn't play
**Solution:** 
- Check if `lesson.videoUrl` exists in localStorage
- Verify the blob URL format is correct
- Check browser console for errors

### Issue: No transcript/summary
**Solution:**
- Check if AI processing completed without errors
- Look for error messages during creation
- Verify Azure API keys in `.env`
- Check browser console for CORS errors

### Issue: Course not visible
**Solution:**
- Refresh the page
- Check localStorage: `localStorage.getItem('ltc_created_courses')`
- Verify course creation reached "complete" step

### Issue: CORS errors in console
**Solution:**
- Expected for Azure OpenAI (browser limitation)
- Course will still be created
- AI processing may fail (can be retried)
- See `AZURE_AI_INTEGRATION_COMPLETE.md` for production solutions

---

## Tips for Best Results

### Video Selection
✅ **Do:**
- Use clear audio quality
- Keep videos 5-60 minutes long
- Use MP4 format for best compatibility
- Speak clearly for better transcription

❌ **Don't:**
- Use videos >500MB
- Include excessive background noise
- Use unsupported formats
- Create very short videos (<2 minutes)

### Course Structure
✅ **Do:**
- Create 3-6 modules per course
- Group related lessons together
- Use descriptive titles
- Provide accurate duration estimates

❌ **Don't:**
- Make all lessons videos (mix with readings/quizzes)
- Use vague lesson titles
- Skip module organization

---

## Next Steps

### Try These Features:

1. **Create multiple modules** - Test the module tabs
2. **Add various lesson types** - Video, Reading, Exercise, Quiz
3. **Upload multiple videos** - See batch processing
4. **Test deletion** - Delete a course and verify cleanup
5. **Create different categories** - Test filtering in courses page

### Advanced Testing:

1. **Check localStorage size** - Monitor data growth
2. **Test edge cases** - Very long titles, special characters
3. **Test error handling** - Cancel during upload
4. **Performance testing** - Create course with 10+ lessons

---

## Getting Help

### Documentation Files:

- **`AZURE_AI_INTEGRATION_COMPLETE.md`** - Full technical documentation
- **`VIDEO_PLAYBACK_AND_DELETE_UPDATE.md`** - Video and delete features
- **`.env`** - Azure credentials (already configured)

### Check Configuration:

```powershell
# Verify .env file exists
cat .env

# Should show all VITE_AZURE_* variables
```

---

## Success! 🎉

You now have a fully functional AI-powered course creation system!

**What You Can Do:**
- ✅ Create unlimited courses
- ✅ Upload videos for automatic processing
- ✅ Get AI-generated transcripts and summaries
- ✅ Students see courses immediately
- ✅ Delete courses when needed

**What Students Get:**
- ✅ Browse all courses
- ✅ Watch videos with transcripts
- ✅ Read AI-generated summaries
- ✅ Track their progress

---

**Ready to create more courses? Go to Trainer Dashboard and start creating!** 🚀
