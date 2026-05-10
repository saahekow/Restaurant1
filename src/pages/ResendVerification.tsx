import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck, UtensilsCrossed } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { emailPattern, signupRedirectUrl, withTimeout } from "@/lib/auth-utils";

const ResendVerification = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!emailPattern.test(email.trim())) {
      toast({
        title: "Invalid email",
        description: "Enter the email address used during signup.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const { error } = await withTimeout(
        supabase.auth.resend({
          type: "signup",
          email: email.trim(),
          options: {
            emailRedirectTo: signupRedirectUrl,
          },
        }),
        "Verification resend",
      );

      if (error) {
        throw error;
      }

      toast({
        title: "Verification email sent",
        description: "Check your inbox for the new confirmation link.",
      });
    } catch (error) {
      console.error("Verification resend failed:", error);
      toast({
        title: "Could not resend",
        description: error instanceof Error ? error.message : "Please try again.",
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
          <h1 className="text-4xl font-bold text-primary-foreground mb-4">Resend verification</h1>
          <p className="text-primary-foreground/80 text-lg">If the first email never arrived, we can send a fresh verification link.</p>
        </div>
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-primary-foreground/10" />
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-primary-foreground/10" />
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground">Resend verification email</h2>
            <p className="text-muted-foreground mt-2">Use the same email address from signup.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email</label>
              <div className="relative">
                <MailCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {loading ? "Resending..." : "Resend Verification Email"}
            </button>
          </form>

          <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            <ArrowLeft className="w-4 h-4" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResendVerification;
