"use client";

import { signIn } from "next-auth/react";
import { motion } from "framer-motion";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center grid-pattern">
      <div className="fixed inset-0 scanline" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative glass rounded-2xl p-10 max-w-md w-full mx-4"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="inline-flex items-center gap-3 mb-6"
          >
            <div className="w-10 h-10 rounded-lg bg-flux-cyan/20 flex items-center justify-center glow-cyan">
              <span className="text-flux-cyan font-mono font-bold text-lg">F</span>
            </div>
            <span className="text-2xl font-mono font-bold text-white tracking-wider">
              FLUX
            </span>
          </motion.div>
          <h1 className="text-xl font-semibold text-white mb-2">
            Financial Tracker
          </h1>
          <p className="text-sm text-zinc-400">
            Sign in to access your financial dashboard
          </p>
        </div>

        <button
          onClick={() => signIn("google", { callbackUrl: "/" })}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-white/5 border border-white/10 hover:border-flux-cyan/30 hover:bg-white/10 transition-all duration-300 group cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span className="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors">
            Continue with Google
          </span>
        </button>

        <div className="mt-6 text-center">
          <p className="text-xs text-zinc-500">
            Your data stays private and secure
          </p>
        </div>
      </motion.div>
    </div>
  );
}
