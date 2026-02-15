import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import TrainerLayout from "@/components/TrainerLayout";
import { trainerCourses } from "@/data/trainer";
import { getCreatedCourses, deleteCourse } from "@/services/courseService";
import { Plus, Users, BookOpen, Trash2 } from "lucide-react";
import { Course } from "@/data/courses";
import { toast } from "sonner";

const TrainerDashboard = () => {
  const location = useLocation();
  const [createdCourses, setCreatedCourses] = useState<Course[]>([]);
  
  useEffect(() => {
    // Load created courses
    setCreatedCourses(getCreatedCourses());
  }, [location.key]);

  const handleDeleteCourse = (courseId: string, courseTitle: string) => {
    if (confirm(`Are you sure you want to delete "${courseTitle}"? This action cannot be undone.`)) {
      try {
        deleteCourse(courseId);
        setCreatedCourses(getCreatedCourses()); // Reload courses
        toast.success("Course deleted successfully");
      } catch (error) {
        console.error("Failed to delete course:", error);
        toast.error("Failed to delete course");
      }
    }
  };

  // Combine static trainer courses with created courses
  const allCourses = [...trainerCourses, ...createdCourses.map(c => ({
    id: c.id,
    title: c.title,
    description: c.description,
    enrolledStudents: c.students || 0,
    modules: c.modules,
    status: "published" as const,
    createdAt: c.createdAt || new Date().toISOString(),
    isCreated: c.isCreated || false,
  }))];

  const publishedCourses = allCourses.filter((c) => c.status === "published");
  const draftCourses = allCourses.filter((c) => c.status === "draft");
  const totalStudents = allCourses.reduce((sum, course) => sum + course.enrolledStudents, 0);

  return (
    <TrainerLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">My Courses</h1>
        <p className="text-muted-foreground">Manage your courses and track student progress</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Published Courses</p>
              <p className="text-3xl font-bold text-foreground">{publishedCourses.length}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Students</p>
              <p className="text-3xl font-bold text-foreground">{totalStudents}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Draft Courses</p>
              <p className="text-3xl font-bold text-foreground">{draftCourses.length}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <Plus className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Create Course Button */}
      <Link
        to="/trainer/create-course"
        className="inline-flex items-center gap-2 mb-8 px-6 py-3 rounded-lg bg-gradient-accent text-accent-foreground font-semibold hover:opacity-90 transition-opacity"
      >
        <Plus className="w-5 h-5" />
        Create New Course
      </Link>

      {/* Published Courses */}
      {publishedCourses.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-foreground mb-5">Published Courses</h2>
          <div className="space-y-4">
            {publishedCourses.map((course) => (
              <div key={course.id} className="bg-card rounded-xl border border-border p-6 hover:border-accent/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-2">{course.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{course.description}</p>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span>{course.enrolledStudents} students</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <BookOpen className="w-4 h-4" />
                        <span>{course.modules.length} modules</span>
                      </div>
                      <span className="text-xs px-3 py-1 rounded-full bg-success/10 text-success font-medium">Published</span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {!(course as any).isCreated && (
                      <>
                        <Link
                          to={`/trainer/course/${course.id}`}
                          className="px-4 py-2 rounded-lg bg-sidebar-accent text-sidebar-primary font-medium text-sm hover:opacity-90 transition-opacity"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/trainer/course/${course.id}/progress`}
                          className="px-4 py-2 rounded-lg border border-border text-foreground font-medium text-sm hover:bg-muted transition-colors"
                        >
                          Progress
                        </Link>
                      </>
                    )}
                    {(course as any).isCreated && (
                      <button
                        onClick={() => handleDeleteCourse(course.id, course.title)}
                        className="px-4 py-2 rounded-lg border border-destructive/50 text-destructive font-medium text-sm hover:bg-destructive/10 transition-colors flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Draft Courses */}
      {draftCourses.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-foreground mb-5">Draft Courses</h2>
          <div className="space-y-4">
            {draftCourses.map((course) => (
              <div key={course.id} className="bg-card rounded-xl border border-border/50 p-6 opacity-75 hover:opacity-100 transition-opacity">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-2">{course.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{course.description}</p>
                    <span className="text-xs px-3 py-1 rounded-full bg-warning/10 text-warning font-medium">Draft</span>
                  </div>
                  <Link
                    to={`/trainer/course/${course.id}`}
                    className="px-4 py-2 rounded-lg bg-sidebar-accent text-sidebar-primary font-medium text-sm hover:opacity-90 transition-opacity ml-4"
                  >
                    Continue Editing
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </TrainerLayout>
  );
};

export default TrainerDashboard;
