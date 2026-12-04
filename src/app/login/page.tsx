"use client";

import { useEffect, useRef, useState } from "react";
import { getCsrfToken } from "next-auth/react";
import { ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/providers/LanguageProvider";

function getSafeCallbackUrl(): string | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("callbackUrl");
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export default function LoginPage() {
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
    // Prefetch only public routes — never prefetch protected /admin routes before login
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

    try {
      const callbackUrl = getSafeCallbackUrl();
      const postCredentials = async (token: string) => {
        const res = await fetch("/api/auth/callback/credentials", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            csrfToken: token,
            email: email.trim().toLowerCase(),
            password,
            json: "true",
            callbackUrl: callbackUrl || "/",
          }).toString(),
        });
        const data = await res.json().catch(() => null);
        return { res, data };
      };

      let csrfToken = csrfTokenRef.current || (await getCsrfToken()) || "";
      csrfTokenRef.current = csrfToken;

      let { res, data } = await postCredentials(csrfToken);

      if (typeof data?.url === "string" && data.url.includes("csrf=true")) {
        csrfToken = (await getCsrfToken()) || "";
        csrfTokenRef.current = csrfToken;
        ({ res, data } = await postCredentials(csrfToken));
      }

      const hasAuthError =
        !res.ok ||
        (typeof data?.url === "string" && data.url.includes("error="));

      if (hasAuthError) {
        setError("Invalid email or password");
        setIsLoading(false);
        return;
      }

      if (callbackUrl) {
        window.location.assign(callbackUrl);
        return;
      }

      const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
      const sessionData = await sessionRes.json().catch(() => null);
      const target = sessionData?.user?.role === "ADMIN" ? "/admin/dashboard" : "/";
      window.location.assign(target);
    } catch {
      setError("Unable to sign in right now. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className={`relative flex min-h-screen items-center justify-center overflow-hidden p-4 ${locale === "am" ? "font-amharic" : ""}`}>
      <div className="absolute top-1/2 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-900/10 blur-[100px]" />

      <div className="w-full max-w-md">
        <div className="mb-12 text-center">
          <Link href="/" className="mb-8 inline-flex items-center gap-2">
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
          <h1 className="mb-2 text-4xl font-bold">{t("auth.welcome_back")}</h1>
          <p className="text-muted-foreground">{t("auth.sign_in_subtitle")}</p>
        </div>

        <div className="glass-card rounded-[40px] p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-500">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="ml-1 text-sm font-medium text-muted-foreground">{t("auth.email")}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hello@example.com"
                className="w-full rounded-2xl border border-border bg-card px-6 py-4 outline-none transition-all focus:border-primary"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="ml-1 text-sm font-medium text-muted-foreground">{t("auth.password")}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                className="w-full rounded-2xl border border-border bg-card px-6 py-4 outline-none transition-all focus:border-primary"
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
                  <span>{t("auth.sign_in")}...</span>
                </>
              ) : (
                <>
                  {t("auth.sign_in")} <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-muted-foreground">
            {t("auth.no_account")}{" "}
            <Link href="/signup" className="font-bold text-primary hover:underline">
              {t("auth.sign_up_now")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
