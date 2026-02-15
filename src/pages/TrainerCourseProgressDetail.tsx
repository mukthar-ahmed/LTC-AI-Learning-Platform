import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TrainerLayout from "@/components/TrainerLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAllCourses } from "@/data/courses";
import { studentProgress } from "@/data/trainer";
import {
  ArrowLeft,
  BarChart3,
  TrendingUp,
  Users,
  Clock,
  Target,
  Search,
  Download,
  Mail,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

interface StudentProgressData {
  studentId: string;
  studentName: string;
  email: string;
  enrollmentDate: string;
  overallProgress: number;
  completedLessons: number;
  totalLessons: number;
  lastAccessDate: string;
  status: "active" | "inactive" | "completed";
}

const TrainerCourseProgressDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"progress" | "name" | "recent">("progress");

  const course = getAllCourses().find((c) => c.id === courseId);

  if (!course) {
    return (
      <TrainerLayout>
        <div className="mb-8">
          <button
            onClick={() => navigate("/trainer/courses")}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to courses
          </button>
        </div>
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <p className="text-muted-foreground">Course not found</p>
          </CardContent>
        </Card>
      </TrainerLayout>
    );
  }

  // Get students for this course
  const courseStudents: StudentProgressData[] = studentProgress
    .filter((s) => s.courseId === courseId)
    .map((s) => ({
      ...s,
      status:
        s.overallProgress === 100
          ? "completed"
          : new Date(s.lastAccessDate) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          ? "active"
          : "inactive",
    }));

  // Filter and sort
  const filteredStudents = courseStudents
    .filter((s) => s.studentName.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "progress") return b.overallProgress - a.overallProgress;
      if (sortBy === "name") return a.studentName.localeCompare(b.studentName);
      if (sortBy === "recent") {
        return new Date(b.lastAccessDate).getTime() - new Date(a.lastAccessDate).getTime();
      }
      return 0;
    });

  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  const avgProgress = courseStudents.length
    ? Math.round(courseStudents.reduce((sum, s) => sum + s.overallProgress, 0) / courseStudents.length)
    : 0;
  const activeStudents = courseStudents.filter((s) => s.status === "active").length;
  const completedStudents = courseStudents.filter((s) => s.status === "completed").length;

  const handleSendMessage = (studentId: string) => {
    toast.success("Message sent to student!");
  };

  const handleExportData = () => {
    toast.success("Exporting progress data...");
  };

  return (
    <TrainerLayout>
      <div className="mb-8">
        <button
          onClick={() => navigate("/trainer/courses")}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to courses
        </button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">{course.title}</h1>
            <p className="text-muted-foreground">Track student progress and engagement</p>
          </div>
          <Button onClick={handleExportData} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold text-foreground mt-1">{courseStudents.length}</p>
              </div>
              <Users className="w-5 h-5 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg Progress</p>
                <p className="text-2xl font-bold text-foreground mt-1">{avgProgress}%</p>
              </div>
              <BarChart3 className="w-5 h-5 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active This Week</p>
                <p className="text-2xl font-bold text-foreground mt-1">{activeStudents}</p>
              </div>
              <TrendingUp className="w-5 h-5 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-foreground mt-1">{completedStudents}</p>
              </div>
              <Target className="w-5 h-5 text-accent" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Info */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Modules</p>
              <p className="text-lg font-semibold text-foreground">{course.modules.length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total Lessons</p>
              <p className="text-lg font-semibold text-foreground">{totalLessons}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Course Duration</p>
              <p className="text-lg font-semibold text-foreground">{course.duration}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Category</p>
              <p className="text-lg font-semibold text-foreground">{course.category}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress Distribution */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Progress Distribution</CardTitle>
          <CardDescription>How students are progressing through the course</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { range: "0-25%", count: courseStudents.filter((s) => s.overallProgress < 25).length, color: "bg-red-500" },
              { range: "25-50%", count: courseStudents.filter((s) => s.overallProgress >= 25 && s.overallProgress < 50).length, color: "bg-orange-500" },
              { range: "50-75%", count: courseStudents.filter((s) => s.overallProgress >= 50 && s.overallProgress < 75).length, color: "bg-yellow-500" },
              { range: "75-100%", count: courseStudents.filter((s) => s.overallProgress >= 75).length, color: "bg-green-500" },
            ].map((item) => (
              <div key={item.range} className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground w-16">{item.range}</span>
                <div className="flex-1 h-8 bg-muted rounded-lg overflow-hidden flex items-center">
                  <div
                    className={`h-full ${item.color} flex items-center justify-center transition-all`}
                    style={{ width: `${courseStudents.length ? (item.count / courseStudents.length) * 100 : 0}%` }}
                  >
                    {item.count > 0 && <span className="text-xs font-medium text-white px-2">{item.count}</span>}
                  </div>
                </div>
                <span className="text-sm font-medium text-foreground w-12">{item.count}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Student Progress</CardTitle>
              <CardDescription>Detailed view of each student's progress</CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 rounded-lg bg-muted border border-border text-foreground text-sm"
              >
                <option value="progress">Sort by Progress</option>
                <option value="name">Sort by Name</option>
                <option value="recent">Recently Active</option>
              </select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filteredStudents.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted-foreground">No students found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredStudents.map((student) => (
                <div
                  key={student.studentId}
                  className="p-4 border border-border rounded-lg hover:border-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-foreground">{student.studentName}</h4>
                      <p className="text-sm text-muted-foreground">{student.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-foreground">{student.overallProgress}%</p>
                      <Badge
                        variant={
                          student.status === "completed"
                            ? "default"
                            : student.status === "active"
                            ? "secondary"
                            : "outline"
                        }
                        className="text-xs mt-1"
                      >
                        {student.status === "completed" && "✓ Completed"}
                        {student.status === "active" && "Active"}
                        {student.status === "inactive" && "Inactive"}
                      </Badge>
                    </div>
                  </div>

                  <Progress value={student.overallProgress} className="h-2 mb-3" />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Lessons Completed</p>
                      <p className="font-medium text-foreground">
                        {student.completedLessons} / {student.totalLessons}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Enrolled Date</p>
                      <p className="font-medium text-foreground">{new Date(student.enrollmentDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs mb-1">Last Active</p>
                      <p className="font-medium text-foreground">{new Date(student.lastAccessDate).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* At-risk indicator */}
                  {student.status === "inactive" && (
                    <div className="mt-3 p-3 rounded-lg bg-warning/10 border border-warning/20 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-warning">Student at risk</p>
                        <p className="text-xs text-warning/80">No activity for 7+ days</p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSendMessage(student.studentId)}
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Send Message
                    </Button>
                    <Button size="sm" variant="ghost">
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </TrainerLayout>
  );
};

export default TrainerCourseProgressDetail;
