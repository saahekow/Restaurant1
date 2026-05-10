import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Lock, UtensilsCrossed } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { passwordChecks, validateSignupInput, withTimeout } from "@/lib/auth-utils";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY" || session) {
        setReady(true);
        setChecking(false);
      }
    });

    withTimeout(supabase.auth.getSession(), "Recovery session lookup")
      .then(({ data: { session } }) => {
        if (!active) return;
        setReady(Boolean(session));
        setChecking(false);
      })
      .catch((error) => {
        console.error("Recovery session check failed:", error);
        if (!active) return;
        setReady(false);
        setChecking(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const passwordStrength = useMemo(
    () => passwordChecks.filter((rule) => rule.test(password)).length,
    [password],
  );

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const validationError = validateSignupInput({
      fullName: "Password Reset",
      email: "reset@example.com",
      password,
      confirmPassword,
    });

    if (validationError) {
      toast({
        title: "Password requirements not met",
        description: validationError,
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const { error } = await withTimeout(
        supabase.auth.updateUser({ password }),
        "Password update",
      );

      if (error) {
        throw error;
      }

      toast({
        title: "Password updated",
        description: "You can now sign in with your new password.",
      });

      navigate("/login");
    } catch (error) {
      console.error("Password update failed:", error);
      toast({
        title: "Reset failed",
        description: error instanceof Error ? error.message : "Could not update password.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent-foreground opacity-90" />
        <div className="relative z-10 text-center px-12">
          <div className="w-20 h-20 rounded-2xl bg-primary-foreground/20 backdrop-blur flex items-center justify-center mx-auto mb-8">
            <UtensilsCrossed className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold text-primary-foreground mb-4">Create a new password</h1>
          <p className="text-primary-foreground/80 text-lg">Choose a stronger password and get back into RestaurantOS securely.</p>
        </div>
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-primary-foreground/10" />
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-primary-foreground/10" />
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground">Reset password</h2>
            <p className="text-muted-foreground mt-2">Set a new password for your account.</p>
          </div>

          {checking ? (
            <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              Verifying your reset link...
            </div>
          ) : !ready ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-6 text-center">
                <h3 className="text-lg font-bold text-foreground">Reset link not ready</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  This link may be expired or the recovery session has not started yet. Request a fresh password reset email.
                </p>
              </div>
              <Link to="/forgot-password" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                <ArrowLeft className="w-4 h-4" />
                Request a new reset link
              </Link>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">New password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Create a strong password"
                      required
                      className="w-full pl-10 pr-12 py-3 rounded-xl border border-border bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Confirm new password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Repeat the new password"
                      required
                      className="w-full pl-10 pr-12 py-3 rounded-xl border border-border bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card px-4 py-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">Password strength</span>
                    <span className="text-muted-foreground">{passwordStrength}/{passwordChecks.length}</span>
                  </div>
                  <div className="mt-3 space-y-2 text-xs">
                    {passwordChecks.map((rule) => {
                      const passed = rule.test(password);
                      return (
                        <p key={rule.label} className={passed ? "text-success" : "text-muted-foreground"}>
                          {passed ? "✓" : "•"} {rule.label}
                        </p>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {loading ? "Updating password..." : "Update Password"}
                </button>
              </form>

              <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                <ArrowLeft className="w-4 h-4" />
                Back to login
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
