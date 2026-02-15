import TrainerLayout from "@/components/TrainerLayout";
import { studentProgress, trainerCourses } from "@/data/trainer";
import { Progress } from "@/components/ui/progress";
import { Users, TrendingUp, Calendar } from "lucide-react";

const StudentProgress = () => {
  return (
    <TrainerLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Student Progress</h1>
        <p className="text-muted-foreground">Track your students' learning journey and engagement</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Students</p>
              <p className="text-3xl font-bold text-foreground">{studentProgress.length}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Avg. Progress</p>
              <p className="text-3xl font-bold text-foreground">
                {Math.round(studentProgress.reduce((sum, s) => sum + s.overallProgress, 0) / studentProgress.length)}%
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Active This Week</p>
              <p className="text-3xl font-bold text-foreground">
                {studentProgress.filter((s) => {
                  const lastAccess = new Date(s.lastAccessDate);
                  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                  return lastAccess > oneWeekAgo;
                }).length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <Calendar className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">Student Details</h2>
        {trainerCourses.map((course) => {
          const courseStudents = studentProgress.filter((s) => s.courseId === course.id);
          if (courseStudents.length === 0) return null;

          return (
            <div key={course.id} className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="px-6 py-4 border-b border-border bg-muted/50">
                <h3 className="font-semibold text-card-foreground">{course.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{courseStudents.length} students enrolled</p>
              </div>

              <div className="divide-y divide-border">
                {courseStudents.map((student) => (
                  <div key={student.studentId} className="px-6 py-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm font-medium text-card-foreground">{student.studentName}</p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                      <span className="text-lg font-bold text-foreground">{student.overallProgress}%</span>
                    </div>

                    <Progress value={student.overallProgress} className="h-2 mb-3" />

                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {student.completedLessons}/{student.totalLessons} lessons completed
                      </span>
                      <span>Last accessed: {new Date(student.lastAccessDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </TrainerLayout>
  );
};

export default StudentProgress;
