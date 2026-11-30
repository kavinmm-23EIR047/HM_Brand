"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Phone, Sparkles, UserRound } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { useStore } from "@/components/store";
import { AuthWelcomeMascot, type MascotAuthReaction } from "@/components/auth-welcome-mascot";

type AuthMode = "login" | "register";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const { loginUser, registerUser, user } = useStore();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<"idle" | "name" | "email" | "password">("idle");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const registering = mode === "register";

  // Derive the mascot's live reaction based on active field & password visibility
  const mascotReaction: MascotAuthReaction =
    focusedField === "password"
      ? showPassword || showConfirmPassword
        ? "showPassword"
        : "password"
      : focusedField;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (registering && password !== confirmPassword) {
      setError("Your passwords do not match. Please check and try again.");
      return;
    }

    setLoading(true);
    try {
      if (registering) {
        const result = await registerUser(fullName, email, password, phone.trim() || undefined);
        if (!result.success) {
          setError(result.message || "We could not create your account. Please try again.");
          return;
        }
        setSuccess("Your account is ready. Taking you to your account page…");
        window.setTimeout(() => router.push("/account"), 700);
      } else {
        const result = await loginUser(email, password);
        if (!result.success) {
          setError(result.message || "The email or password was not recognized.");
          return;
        }
        router.push(result.role === "ADMIN" ? "/admin" : "/account");
      }
    } catch {
      setError("Could not connect to the account service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    "w-full rounded-[10px] border border-brand-border bg-white py-3.5 pl-11 pr-4 text-sm font-medium text-brand-ink outline-none transition placeholder:text-brand-slate/50 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15";
  const labelClass = "mb-1.5 block text-xs font-semibold text-brand-heading";

  return (
    <div className="flex min-h-screen flex-col bg-brand-surface text-brand-ink font-sans">
      <Navigation />

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-8 sm:px-6 sm:py-14">
        {/* Subtle Aval-inspired Kolam Dot & Sandal Wash */}
        <div
          aria-hidden="true"
          className="kolam-dots pointer-events-none absolute inset-y-0 left-0 w-1/2 opacity-30 [mask-image:linear-gradient(90deg,black,transparent)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-6 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: ANIMATED MASCOT WELCOME PORTRAIT (AVAL STYLE, UNMODIFIED MASCOT) */}
          <div className="lg:col-span-5">
            <AuthWelcomeMascot mode={mode} reaction={mascotReaction} />
          </div>

          {/* RIGHT COLUMN: EDITORIAL AUTH FORM CARD */}
          <div className="lg:col-span-7">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              className="relative w-full overflow-hidden rounded-2xl border border-[#EAE1D3] bg-[#FFFDF8] shadow-card"
            >
              <div className="h-1 bg-gradient-to-r from-brand-primary via-brand-accent to-brand-green" />

              <div className="px-6 py-7 sm:px-10 sm:py-9">
                {/* Aval-style Spring Tab Switcher: Sign In / Create Account */}
                <div className="relative mb-7 grid grid-cols-2 rounded-xl border border-[#EAE1D3] bg-[#F5EFE3] p-1 text-xs sm:text-sm font-bold">
                  <Link
                    href="/login"
                    className={`relative z-10 flex items-center justify-center rounded-lg py-2.5 transition-colors ${
                      !registering ? "text-white" : "text-brand-slate hover:text-brand-heading"
                    }`}
                  >
                    {!registering && (
                      <motion.span
                        layoutId="hm-auth-pill"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-brand-primary shadow-xs"
                      />
                    )}
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/register"
                    className={`relative z-10 flex items-center justify-center rounded-lg py-2.5 transition-colors ${
                      registering ? "text-white" : "text-brand-slate hover:text-brand-heading"
                    }`}
                  >
                    {registering && (
                      <motion.span
                        layoutId="hm-auth-pill"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-brand-primary shadow-xs"
                      />
                    )}
                    <span>Create Account</span>
                  </Link>
                </div>

                {/* Editorial Greeting Pill */}
                <div className="mb-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE1D3] bg-[#FAF4EB] px-3 py-1 mb-2.5">
                    <Sparkles size={13} className="text-brand-primary" />
                    <span className="font-script text-lg sm:text-xl font-bold leading-none text-brand-primary">
                      {registering ? "Vanakkam & Welcome!" : "Vanakkam! Glad you’re back"}
                    </span>
                  </div>
                  <h1 className="font-brand text-2xl font-bold uppercase text-brand-heading sm:text-3xl">
                    {registering ? "Create your account" : "Welcome back"}
                  </h1>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-brand-slate font-normal">
                    {registering
                      ? "Join the HM family for faster checkout, saved addresses, and order updates."
                      : "Sign in to view your orders, saved addresses, and devotional favorites."}
                  </p>
                </div>

                {user && !registering && (
                  <div className="mb-5 flex items-center justify-between gap-3 rounded-[10px] border border-brand-border bg-brand-positive-soft px-4 py-3 text-xs">
                    <span className="text-brand-positive-dark font-medium">
                      Signed in as <strong>{user.fullName}</strong>
                    </span>
                    <Link href={user.role === "ADMIN" ? "/admin" : "/account"} className="shrink-0 font-bold text-brand-primary hover:underline">
                      Open account
                    </Link>
                  </div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="alert"
                    className="mb-5 flex items-start gap-2.5 rounded-[10px] border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-brand-danger"
                  >
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}

                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    className="mb-5 flex items-start gap-2.5 rounded-[10px] border border-brand-positive-dark/20 bg-brand-positive-soft p-3.5 text-xs font-semibold text-brand-positive-dark"
                  >
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                    <span>{success}</span>
                  </motion.div>
                )}

                <AnimatePresence mode="wait">
                  <motion.form
                    key={mode}
                    initial={{ opacity: 0, x: registering ? 16 : -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
                    onSubmit={handleSubmit}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setFocusedField("idle");
                      }
                    }}
                    className="space-y-4"
                  >
                    {registering && (
                      <div>
                        <label htmlFor="auth-name" className={labelClass}>
                          Full name
                        </label>
                        <div className="relative">
                          <UserRound size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate" />
                          <input
                            id="auth-name"
                            required
                            minLength={2}
                            autoComplete="name"
                            value={fullName}
                            onFocus={() => setFocusedField("name")}
                            onChange={(event) => setFullName(event.target.value)}
                            placeholder="e.g. Ramesh Kumar"
                            className={fieldClass}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="auth-email" className={labelClass}>
                        Email address
                      </label>
                      <div className="relative">
                        <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate" />
                        <input
                          id="auth-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onFocus={() => setFocusedField("email")}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="name@example.com"
                          className={fieldClass}
                        />
                      </div>
                    </div>

                    {registering && (
                      <div>
                        <label htmlFor="auth-phone" className={labelClass}>
                          Mobile phone <span className="font-normal text-brand-slate">(optional)</span>
                        </label>
                        <div className="relative">
                          <Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate" />
                          <input
                            id="auth-phone"
                            type="tel"
                            autoComplete="tel"
                            value={phone}
                            onFocus={() => setFocusedField("name")}
                            onChange={(event) => setPhone(event.target.value)}
                            placeholder="+91 98765 43210"
                            className={fieldClass}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="auth-password" className={labelClass}>
                        Password
                      </label>
                      <div className="relative">
                        <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate" />
                        <input
                          id="auth-password"
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={registering ? 6 : 1}
                          autoComplete={registering ? "new-password" : "current-password"}
                          value={password}
                          onFocus={() => setFocusedField("password")}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder={registering ? "Create a password" : "Enter your password"}
                          className={`${fieldClass} pr-12`}
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => {
                            setShowPassword((visible) => !visible);
                            setFocusedField("password");
                          }}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-heading cursor-pointer"
                        >
                          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                      </div>
                    </div>

                    {registering && (
                      <div>
                        <label htmlFor="auth-confirm-password" className={labelClass}>
                          Confirm password
                        </label>
                        <div className="relative">
                          <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-slate" />
                          <input
                            id="auth-confirm-password"
                            type={showConfirmPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onFocus={() => setFocusedField("password")}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            placeholder="Confirm your password"
                            className={`${fieldClass} pr-12`}
                          />
                          <button
                            type="button"
                            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                            onClick={() => {
                              setShowConfirmPassword((visible) => !visible);
                              setFocusedField("password");
                            }}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-slate hover:text-brand-heading cursor-pointer"
                          >
                            {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-aval btn-aval-crimson mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[10px] bg-brand-primary px-6 py-3.5 font-sans text-sm font-semibold uppercase tracking-wider text-white border border-brand-accent/40 shadow-sm disabled:cursor-wait disabled:opacity-60 cursor-pointer"
                    >
                      {loading ? (
                        registering ? "Creating account…" : "Signing in…"
                      ) : (
                        <>
                          <span>{registering ? "Create account" : "Sign in"}</span>
                          <ArrowRight size={17} className="arrow" />
                        </>
                      )}
                    </button>
                  </motion.form>
                </AnimatePresence>

                <div className="mt-7 border-t border-[#EAE1D3] pt-5 text-center text-xs sm:text-sm text-brand-slate">
                  {registering ? (
                    <>
                      Already have an account?{" "}
                      <Link href="/login" className="link-line text-brand-primary">
                        Sign in here
                      </Link>
                    </>
                  ) : (
                    <>
                      Don&apos;t have an account?{" "}
                      <Link href="/register" className="link-line text-brand-primary">
                        Create a new account
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
