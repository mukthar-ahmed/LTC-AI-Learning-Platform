import AppLayout from "@/components/AppLayout";
import { StatCard } from "@/components/StatCard";
import { CourseCard } from "@/components/CourseCard";
import { getAllCourses, Course } from "@/data/courses";
import { BookOpen, Brain, TrendingUp, Clock, ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useUser } from "@/context/UserContext";
import heroBanner from "@/assets/hero-banner.jpg";
import { useEffect, useState } from "react";

const Dashboard = () => {
  const location = useLocation();
  const { user } = useUser();
  const firstName = user?.name.split(" ")[0] || "User";
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    // Load courses (static + created)
    setCourses(getAllCourses());
  }, [location.key]);

  return (
    <AppLayout>
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden mb-8 h-56">
        <img src={heroBanner} alt="LTC Learn" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-hero/80 flex items-center px-10">
          <div>
            <h1 className="text-3xl font-bold text-primary-foreground mb-2">
              Welcome back, {firstName} 👋
            </h1>
            <p className="text-primary-foreground/70 max-w-lg">
              Continue your learning journey. You have 3 courses in progress and 2 new AI-generated summaries ready for review.
            </p>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-lg bg-gradient-accent text-accent-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Continue Learning <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard
          title="Courses Enrolled"
          value="4"
          subtitle="2 in progress"
          icon={<BookOpen className="w-6 h-6" />}
        />
        <StatCard
          title="Lessons Completed"
          value="18"
          subtitle="Out of 78 total"
          icon={<TrendingUp className="w-6 h-6" />}
          progress={23}
        />
        <StatCard
          title="AI Insights"
          value="12"
          subtitle="Summaries & notes generated"
          icon={<Brain className="w-6 h-6" />}
        />
        <StatCard
          title="Study Time"
          value="24h"
          subtitle="This month"
          icon={<Clock className="w-6 h-6" />}
        />
      </div>

      {/* Recent Courses */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-foreground">Continue Learning</h2>
          <Link to="/courses" className="text-sm text-accent font-medium hover:underline">
            View all courses
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0, 3).map((course) => (
            <CourseCard key={course.id} {...course} />
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-bold text-foreground mb-5">Recent Activity</h2>
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="space-y-4">
            {[
              { action: "Completed lesson", detail: "What is Artificial Intelligence?", time: "2 hours ago", color: "bg-success" },
              { action: "AI Summary generated", detail: "Deep Learning Module Overview", time: "5 hours ago", color: "bg-accent" },
              { action: "Started course", detail: "Cloud Computing & Infrastructure", time: "1 day ago", color: "bg-info" },
              { action: "Quiz completed", detail: "ML Fundamentals - Score: 85%", time: "2 days ago", color: "bg-warning" },
            ].map((activity, i) => (
              <div key={i} className="flex items-center gap-4 py-3 border-b border-border last:border-0">
                <div className={`w-2.5 h-2.5 rounded-full ${activity.color} flex-shrink-0`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-card-foreground">{activity.action}</p>
                  <p className="text-xs text-muted-foreground">{activity.detail}</p>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
