import AppLayout from "@/components/AppLayout";
import { Progress } from "@/components/ui/progress";
import { getAllCourses } from "@/data/courses";
import { TrendingUp, Target, Award, Flame } from "lucide-react";

const ProgressPage = () => {
  const courses = getAllCourses();

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Progress Tracker</h1>
        <p className="text-muted-foreground">Track your learning journey across all courses</p>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        {[
          { label: "Overall Progress", value: "38%", icon: TrendingUp, color: "text-accent" },
          { label: "Courses Completed", value: "0 / 4", icon: Target, color: "text-info" },
          { label: "Streak", value: "7 days", icon: Flame, color: "text-warning" },
          { label: "Certificates", value: "0", icon: Award, color: "text-success" },
        ].map((stat, i) => (
          <div key={i} className="bg-card rounded-xl border border-border p-5">
            <div className="flex items-center gap-3 mb-2">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-sm text-muted-foreground">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Per-course progress */}
      <div className="space-y-4">
        {courses.map((course) => {
          const total = course.modules.flatMap((m) => m.lessons).length;
          const done = course.modules.flatMap((m) => m.lessons).filter((l) => l.completed).length;
          const pct = Math.round((done / total) * 100);
          return (
            <div key={course.id} className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-4 mb-4">
                <img src={course.image} alt={course.title} className="w-14 h-14 rounded-lg object-cover" />
                <div className="flex-1">
                  <h3 className="font-semibold text-card-foreground">{course.title}</h3>
                  <p className="text-xs text-muted-foreground">{done} of {total} lessons completed</p>
                </div>
                <span className="text-2xl font-bold text-foreground">{pct}%</span>
              </div>
              <Progress value={pct} className="h-2.5" />
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
};

export default ProgressPage;
