import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { GoldDivider } from "@/components/site/GoldDivider";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin — Henna Art by Nargis" },
      { name: "description", content: "Admin sign-in for Henna Art by Nargis." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        // Try to claim admin (works if no admin exists yet)
        await supabase.rpc("claim_admin_if_first");
        toast.success("Account created. Redirecting…");
        navigate({ to: "/admin" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await supabase.rpc("claim_admin_if_first");
        navigate({ to: "/admin" });
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="pt-40 pb-32">
      <div className="container-luxe">
        <div className="mx-auto max-w-md">
          <Reveal><p className="eyebrow text-center">Atelier</p></Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-6 text-center font-display text-5xl text-foreground">
              {mode === "signin" ? "Sign in" : "Create account"}
            </h1>
          </Reveal>
          <Reveal delay={0.15}><GoldDivider className="mt-8" /></Reveal>
          <Reveal delay={0.2}>
            <form onSubmit={submit} className="mt-12 space-y-6 border border-border bg-surface p-10">
              <label className="block">
                <span className="eyebrow mb-3 block text-[10px]">Email</span>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="eyebrow mb-3 block text-[10px]">Password</span>
                <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} minLength={6} />
              </label>
              <button type="submit" disabled={busy} className="btn-luxe w-full disabled:opacity-50">
                {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"} <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
                className="w-full font-button text-[11px] text-muted-foreground hover:text-gold"
              >
                {mode === "signin" ? "Need to create an admin account? Sign up" : "Have an account? Sign in"}
              </button>
            </form>
          </Reveal>
          <p className="mt-8 text-center text-[11px] text-muted-foreground font-button">
            The first account to sign up becomes the atelier admin.
          </p>
        </div>
      </div>
    </section>
  );
}

const inputCls = "w-full border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-gold";
