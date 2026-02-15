import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { getAllCourses, Course } from "@/data/courses";
import { BookOpen, Clock, Users, PlayCircle, CheckCircle2, FileText, Brain } from "lucide-react";
import { lessonContent, defaultLessonContent, getLessonContent } from "@/data/lessonContent";
import { getLessonContentById } from "@/services/courseService";

const LessonPage = () => {
  const { courseId, lessonId } = useParams();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    const allCourses = getAllCourses();
    const foundCourse = allCourses.find((c) => c.id === courseId);
    setCourse(foundCourse || null);
  }, [courseId]);

  if (!course) return (
    <AppLayout>
      <div className="py-20 text-center">Course not found.</div>
    </AppLayout>
  );

  // find lesson by id across modules
  let lesson: any = null;
  course.modules.forEach((m) => {
    const found = m.lessons.find((l) => l.id === lessonId);
    if (found) lesson = { ...found, moduleTitle: m.title };
  });

  if (!lesson) {
    return (
      <AppLayout>
        <div className="py-20 text-center">Lesson not found.</div>
      </AppLayout>
    );
  }

  // Get lesson content from static data or created lessons
  let content = lessonContent[lessonId!];
  if (!content) {
    // Try to get from created lessons
    const createdContent = getLessonContentById(lessonId!);
    content = createdContent || defaultLessonContent;
  }
  
  // Use video URL from lesson object first (for created courses), then fallback to content
  const sampleVideo = lesson.videoUrl || content.videoUrl;
  const transcript = content.transcript;
  const aiSummary = content.aiSummary;

  return (
    <AppLayout>
      <div className="mb-4 text-sm text-muted-foreground">
        <Link to="/courses" className="hover:underline">Courses</Link>
        <span className="px-2">›</span>
        <Link to={`/courses/${course.id}`} className="hover:underline">{course.title}</Link>
        <span className="px-2">›</span>
        <span className="font-medium">{lesson.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl overflow-hidden bg-black">
            <video controls src={sampleVideo} className="w-full h-[420px] object-cover bg-black" />
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="inline-flex items-center gap-2 text-xs bg-accent/5 text-accent px-3 py-1 rounded-full">
                    <PlayCircle className="w-4 h-4" /> VIDEO • {lesson.duration}
                  </span>
                  {lesson.completed && <span className="text-sm text-success">Completed</span>}
                </div>

                <h1 className="text-2xl font-bold mb-1">{lesson.title}</h1>
                <p className="text-sm text-muted-foreground">{course.title} · {lesson.moduleTitle}</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-lg">Transcript</h3>
            </div>
            <div className="text-muted-foreground text-sm leading-7">
              <p className="mb-4">{transcript}</p>
              <p className="text-xs text-muted-foreground">End of transcript.</p>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-6 sticky top-20">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-lg">AI Summary</h3>
            </div>
            <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {aiSummary.split("**").map((part, i) =>
                i % 2 === 1 ? (
                  <strong key={i} className="text-card-foreground">{part}</strong>
                ) : (
                  <span key={i}>{part}</span>
                )
              )}
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-4 sticky top-[420px]">
            <h4 className="font-semibold mb-3">Introduction to {course.title}</h4>
            <div className="space-y-2 text-sm">
              {course.modules.flatMap(m => m.lessons).map((l) => (
                <Link key={l.id} to={`/courses/${course.id}/lesson/${l.id}`} className={`flex items-center justify-between px-3 py-2 rounded ${l.id === lesson.id ? 'bg-accent/10 text-accent font-semibold' : 'hover:bg-muted/50'}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center text-success text-xs">{l.completed ? <CheckCircle2 className="w-4 h-4" /> : <span className="text-xs"> </span>}</div>
                    <span className="truncate">{l.title}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{l.duration}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
};

export default LessonPage;
