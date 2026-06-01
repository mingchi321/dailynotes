"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Lock,
  Mail,
  NotebookPen,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { LoadingSpinner } from "@/components/LoadingSpinner";

type AuthMode = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, signIn, signUp } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/expenses");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <LoadingSpinner label="加载中…" />
      </div>
    );
  }

  if (user) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    if (mode === "login") {
      const { error: signInError } = await signIn(email, password);
      setSubmitting(false);
      if (signInError) {
        setError(signInError);
        return;
      }
      router.replace("/expenses");
      return;
    }

    const { error: signUpError, needsConfirmation } = await signUp(
      email,
      password
    );
    setSubmitting(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    if (needsConfirmation) {
      setMessage("注册成功！请查收邮件并点击确认链接，然后再登录。");
      setMode("login");
      setPassword("");
      return;
    }

    router.replace("/expenses");
  }

  return (
    <div className="flex min-h-dvh">
      {/* 左侧品牌区（桌面端） */}
      <div className="relative hidden w-1/2 overflow-hidden bg-sidebar md:flex md:flex-col md:justify-between md:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-teal-900/40 via-transparent to-transparent" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/20">
            <NotebookPen className="h-6 w-6 text-accent-soft" aria-hidden />
          </div>
          <span className="text-xl font-semibold text-white">Daily Notes</span>
        </div>
        <div className="relative space-y-4">
          <h1 className="text-3xl font-bold leading-tight text-white">
            记账与日记，
            <br />
            安全同步每一刻
          </h1>
          <p className="max-w-sm text-stone-400">
            登录后，你的账单和日记会加密存储在云端，手机与电脑数据实时同步，仅你可见。
          </p>
          <div className="flex items-center gap-2 text-sm text-teal-300/80">
            <Sparkles className="h-4 w-4" aria-hidden />
            <span>Supabase Auth 保护你的隐私</span>
          </div>
        </div>
        <p className="relative text-xs text-stone-600">
          © {new Date().getFullYear()} Daily Notes
        </p>
      </div>

      {/* 右侧表单区 */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <div className="mb-8 flex items-center gap-2 md:hidden">
          <NotebookPen className="h-7 w-7 text-accent" aria-hidden />
          <span className="text-xl font-semibold">Daily Notes</span>
        </div>

        <div className="w-full max-w-md">
          <div className="mb-8 text-center md:text-left">
            <h2 className="text-2xl font-bold tracking-tight">
              {mode === "login" ? "欢迎回来" : "创建账号"}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {mode === "login"
                ? "登录以访问你的记账本和日记本"
                : "注册一个新账号，开始记录生活"}
            </p>
          </div>

          <div className="mb-6 flex rounded-xl border border-border bg-stone-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setMessage(null);
              }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all ${
                mode === "login"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
            >
              登录
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
                setMessage(null);
              }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all ${
                mode === "register"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
            >
              注册
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
                <Mail className="h-3.5 w-3.5" aria-hidden />
                邮箱
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted">
                <Lock className="h-3.5 w-3.5" aria-hidden />
                密码
              </span>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="至少 6 位"
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm outline-none transition-shadow focus:border-accent focus:ring-2 focus:ring-accent/20"
              />
            </label>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700" role="status">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : mode === "login" ? (
                <Lock className="h-4 w-4" aria-hidden />
              ) : (
                <UserPlus className="h-4 w-4" aria-hidden />
              )}
              {submitting
                ? "处理中…"
                : mode === "login"
                  ? "登录"
                  : "注册"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
