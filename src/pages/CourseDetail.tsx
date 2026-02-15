import { useParams, Link } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { getAllCourses } from "@/data/courses";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  PlayCircle,
  FileText,
  Code,
  HelpCircle,
  CheckCircle2,
  Circle,
  Clock,
  Users,
  BookOpen,
} from "lucide-react";

const typeIcons = {
  video: PlayCircle,
  reading: FileText,
  exercise: Code,
  quiz: HelpCircle,
};

const CourseDetail = () => {
  const { id } = useParams();
  const course = getAllCourses().find((c) => c.id === id);

  if (!course) {
    return (
      <AppLayout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Course not found.</p>
          <Link to="/courses" className="text-accent hover:underline text-sm mt-2 inline-block">
            Back to courses
          </Link>
        </div>
      </AppLayout>
    );
  }

  const completedLessons = course.modules.flatMap((m) => m.lessons).filter((l) => l.completed).length;
  const totalLessons = course.modules.flatMap((m) => m.lessons).length;
  const progressVal = Math.round((completedLessons / totalLessons) * 100);

  return (
    <AppLayout>
      {/* Back */}
      <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to courses
      </Link>

      {/* Header */}
      <div className="relative rounded-2xl overflow-hidden mb-8 h-64">
        <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-hero/80 flex items-end p-8">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-accent text-accent-foreground mb-3 inline-block">
              {course.category}
            </span>
            <h1 className="text-3xl font-bold text-primary-foreground mb-2">{course.title}</h1>
            <p className="text-primary-foreground/70 max-w-2xl">{course.description}</p>
          </div>
        </div>
      </div>

      {/* Meta & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Modules */}
          <div className="space-y-4">
            {course.modules.map((module, mi) => (
              <div key={module.id} className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="px-6 py-4 border-b border-border">
                  <h3 className="font-semibold text-card-foreground">
                    Module {mi + 1}: {module.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {module.lessons.filter((l) => l.completed).length}/{module.lessons.length} lessons completed
                  </p>
                </div>
                <div className="divide-y divide-border">
                  {module.lessons.map((lesson) => {
                    const Icon = typeIcons[lesson.type];
                    return (
                      <Link
                        key={lesson.id}
                        to={`/courses/${course.id}/lesson/${lesson.id}`}
                        className="flex items-center gap-4 px-6 py-4 hover:bg-muted/50 transition-colors"
                      >
                        {lesson.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        )}
                        <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1">
                          <p className={`text-sm font-medium ${lesson.completed ? "text-muted-foreground" : "text-card-foreground"}`}>
                            {lesson.title}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">{lesson.duration}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-card-foreground mb-4">Your Progress</h3>
            <div className="text-center mb-4">
              <p className="text-4xl font-bold text-foreground">{progressVal}%</p>
              <p className="text-sm text-muted-foreground mt-1">
                {completedLessons} of {totalLessons} lessons
              </p>
            </div>
            <Progress value={progressVal} className="h-3 mb-6" />
            <button className="w-full py-3 rounded-xl bg-gradient-accent text-accent-foreground font-semibold text-sm hover:opacity-90 transition-opacity">
              Continue Learning
            </button>
          </div>

          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-semibold text-card-foreground mb-2">Course Info</h3>
            <div className="flex items-center gap-3 text-sm">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">{course.lessons} lessons</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">{course.duration} total</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">{course.students} enrolled</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default CourseDetail;
