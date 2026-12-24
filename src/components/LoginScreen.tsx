"use client";

import { useState } from "react";
import { authenticateUser, AuthUser, DEMO_ACCOUNTS } from "@/lib/auth";

interface LoginScreenProps {
  onLogin: (user: AuthUser) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState("ops@datastraw.local");
  const [password, setPassword] = useState("OpsManager@2026");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = authenticateUser(email, password);
    if (!user) {
      setError("Invalid email or password. Use one of the demo accounts below.");
      return;
    }
    setError(null);
    onLogin(user);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f4] p-4 text-[#1e293b]">
      <div className="w-full max-w-md space-y-5 rounded-lg border border-[#e5dfd3] bg-white p-6 shadow-sm">
        <div className="border-b border-[#e5dfd3] pb-4">
          <h1 className="text-lg font-semibold text-[#1e293b]">
            Smart Roster Management System
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            Sign in to access monthly roster planning, conflict detection, and coverage controls.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-[#e5dfd3] bg-white px-3 py-2 text-sm text-[#1e293b] focus:border-[#0284c7] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#475569]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-[#e5dfd3] bg-white px-3 py-2 text-sm text-[#1e293b] focus:border-[#0284c7] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded border border-[#0284c7] bg-[#e0f2fe] px-3 py-2 text-xs font-medium text-[#0369a1]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded bg-[#0284c7] py-2 text-sm font-medium text-white hover:bg-[#0369a1]"
          >
            Sign In
          </button>
        </form>

        <div className="space-y-2 border-t border-[#e5dfd3] pt-4">
          <p className="text-xs font-semibold text-[#475569]">
            Demo Role Accounts (Click to Fill &amp; Sign In)
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.password);
                  onLogin({
                    id: acc.id,
                    name: acc.name,
                    email: acc.email,
                    role: acc.role,
                    podId: acc.podId,
                    employeeId: acc.employeeId,
                  });
                }}
                className="w-full rounded border border-[#e5dfd3] bg-[#faf8f4] p-2.5 text-left transition-colors hover:border-[#0284c7] hover:bg-[#e0f2fe]/40"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1e293b]">
                    {acc.name}
                  </span>
                  <span className="rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[10px] font-semibold text-[#0369a1]">
                    {acc.role.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#475569]">{acc.description}</p>
                <p className="mt-1 text-[11px] text-[#0284c7]">
                  {acc.email} / {acc.password}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
