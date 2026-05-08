import { useState, useEffect, FormEvent } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Loader2, ShieldCheck, ArrowLeft } from "lucide-react";
import { z } from "zod";
import MobileShell from "@/components/MobileShell";
import { useAuth } from "@/contexts/AuthContext";
import { migrateGuestScans } from "@/lib/scans";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Min 6 characters").max(72),
  displayName: z.string().trim().min(1).max(60).optional(),
});

const Auth = () => {
  const { user, signIn, signUp, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) navigate(from, { replace: true });
  }, [user, authLoading, from, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password, displayName: mode === "signup" ? displayName : undefined });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    const { error } = mode === "signin"
      ? await signIn(email, password)
      : await signUp(email, password, displayName);
    setSubmitting(false);

    if (error) {
      toast.error(error.includes("already registered") ? "Account exists. Try signing in." : error);
      return;
    }
    if (mode === "signup") {
      toast.success("Welcome to AuthenGlow ✨");
    } else {
      toast.success("Signed in");
    }
    await migrateGuestScans();
    navigate(from, { replace: true });
  };

  return (
    <MobileShell hideNav>
      <div className="bg-hero pt-10 pb-12 px-5 rounded-b-[2.5rem] relative">
        <Link to="/" className="absolute top-5 left-5 w-10 h-10 rounded-full bg-card shadow-soft flex items-center justify-center" aria-label="Back">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-berry text-primary-foreground flex items-center justify-center shadow-glow">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-display font-semibold mt-4">{mode === "signin" ? "Welcome back" : "Join AuthenGlow"}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "signin" ? "Sign in to save scans & reports" : "Build your verified beauty trail"}
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="px-5 mt-6 space-y-3">
        {mode === "signup" && (
          <Field label="Display name" value={displayName} onChange={setDisplayName} placeholder="Anaya" autoComplete="name" />
        )}
        <Field label="Email" value={email} onChange={setEmail} placeholder="you@example.com" type="email" autoComplete="email" />
        <Field label="Password" value={password} onChange={setPassword} placeholder="Min 6 characters" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} />

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-4 py-3.5 rounded-2xl bg-berry text-primary-foreground font-semibold shadow-glow flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="w-full text-sm text-muted-foreground py-3"
        >
          {mode === "signin" ? "New here? " : "Already a member? "}
          <span className="text-primary font-semibold">{mode === "signin" ? "Create account" : "Sign in"}</span>
        </button>

      </form>
    </MobileShell>
  );
};

const Field = ({ label, value, onChange, ...rest }: { label: string; value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) => (
  <div>
    <label className="text-xs uppercase tracking-widest text-muted-foreground">{label}</label>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full mt-2 px-4 py-3 rounded-2xl bg-card shadow-soft text-sm outline-none focus:ring-2 focus:ring-primary/30"
      {...rest}
    />
  </div>
);

export default Auth;
