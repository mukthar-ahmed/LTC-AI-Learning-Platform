import TrainerLayout from "@/components/TrainerLayout";
import { BarChart3 } from "lucide-react";

const TrainerAnalytics = () => {
  return (
    <TrainerLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Analytics</h1>
        <p className="text-muted-foreground">Detailed insights about your courses and student engagement</p>
      </div>

      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
          <BarChart3 className="w-8 h-8 text-accent" />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Analytics Dashboard</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Comprehensive analytics and insights about your courses, student engagement, and performance metrics will be available here.
        </p>
        <p className="text-sm text-muted-foreground mt-4">Coming soon</p>
      </div>
    </TrainerLayout>
  );
};

export default TrainerAnalytics;
