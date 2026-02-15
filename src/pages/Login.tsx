import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { users } from "@/data/users";
import { toast } from "@/hooks/use-toast";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const user = users.find(
        (u) => u.email === email.trim().toLowerCase() && u.password === password
      );

      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        
        // Dispatch storage event to notify UserContext of update
        window.dispatchEvent(new StorageEvent("storage", {
          key: "currentUser",
          newValue: JSON.stringify(user),
        }));
        
        toast({ title: "Welcome back!", description: `Logged in as ${user.name}` });
        
        // Route based on role
        if (user.role === "Trainer") {
          navigate("/trainer/courses");
        } else if (user.role === "Admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      } else {
        toast({ title: "Login failed", description: "Invalid email or password", variant: "destructive" });
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-primary p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-xl bg-gradient-accent flex items-center justify-center mb-4 shadow-glow">
            <Sparkles className="w-7 h-7 text-accent-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-sidebar-foreground">LTC Learn</h1>
          <p className="text-sm text-sidebar-muted mt-1">Knowledge Intelligence Platform</p>
        </div>

        {/* Card */}
        <div className="bg-card rounded-2xl shadow-xl border border-border p-8">
          <h2 className="text-xl font-semibold text-foreground text-center mb-1">Sign In</h2>
          <p className="text-sm text-muted-foreground text-center mb-6">
            Enter your credentials to continue
          </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@ltclearn.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default Login;