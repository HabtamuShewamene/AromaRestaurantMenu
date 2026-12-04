"use client";

import { useEffect, useRef, useState } from "react";
import { getCsrfToken } from "next-auth/react";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const csrfTokenRef = useRef<string | null>(null);
  const router = useRouter();
  const { locale, t } = useLanguage();

  useEffect(() => {
    let active = true;
    void getCsrfToken().then((token) => {
      if (active && token) {
        csrfTokenRef.current = token;
      }
    });
    router.prefetch("/");
    router.prefetch("/menu");
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError("");
    setIsLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: normalizedEmail, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create account");
      }

      const csrfToken = csrfTokenRef.current || (await getCsrfToken()) || "";
      const loginRes = await fetch("/api/auth/callback/credentials", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          csrfToken,
          email: normalizedEmail,
          password,
          json: "true",
          callbackUrl: "/",
        }).toString(),
      });

      const loginData = await loginRes.json().catch(() => null);
      if (!loginRes.ok || (typeof loginData?.url === "string" && loginData.url.includes("error="))) {
        window.location.assign("/login");
        return;
      }

      window.location.assign("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setIsLoading(false);
    }
  };

  return (
    <div className={`relative flex min-h-screen items-center justify-center overflow-hidden p-4 ${locale === "am" ? "font-amharic" : ""}`}>
      <div className="absolute top-1/2 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-900/10 blur-[100px]" />

      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <Link href="/" className="mb-6 inline-flex items-center gap-2">
            <div className="flex items-center justify-center w-14 h-14 relative">
              <img src="/aroma-logo.png?v=3" alt="Aroma Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col text-left">
              <span className={`text-2xl font-bold tracking-tight text-foreground ${locale === "am" ? "font-amharic" : "font-playfair"}`}>
                {t("brand.name")}
              </span>
              <span className={`text-[9px] text-primary font-semibold -mt-1 ${locale === "am" ? "font-amharic tracking-normal" : "tracking-[0.25em] uppercase"}`}>
                {t("brand.subtitle")}
              </span>
            </div>
          </Link>
          <h1 className="mb-2 text-4xl font-bold">{t("auth.create_account")}</h1>
          <p className="text-muted-foreground">{t("auth.sign_up_subtitle")}</p>
        </div>

        <div className="glass-card rounded-[40px] p-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-500">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="ml-1 text-sm font-medium text-muted-foreground">{t("auth.full_name")}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sophia Martinez"
                className="w-full rounded-2xl border border-border bg-card px-6 py-4 outline-none transition-all focus:border-primary text-foreground"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="ml-1 text-sm font-medium text-muted-foreground">{t("auth.email")}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sophia@example.com"
                className="w-full rounded-2xl border border-border bg-card px-6 py-4 outline-none transition-all focus:border-primary text-foreground"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="ml-1 text-sm font-medium text-muted-foreground">{t("auth.password")}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                minLength={6}
                className="w-full rounded-2xl border border-border bg-card px-6 py-4 outline-none transition-all focus:border-primary text-foreground"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground transition-all hover:scale-[1.02] hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>{t("auth.create_account")}...</span>
                </>
              ) : (
                <>
                  {t("auth.create_account")} <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            {t("auth.have_account")}{" "}
            <Link href="/login" className="font-bold text-primary hover:underline">
              {t("auth.sign_in_now")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
