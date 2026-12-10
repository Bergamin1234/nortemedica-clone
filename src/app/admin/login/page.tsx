"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, User } from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Credenciais inválidas.");
        setLoading(false);
        return;
      }

      const nextPath = searchParams.get("next");
      const safeNext =
        nextPath && nextPath.startsWith("/admin") && !nextPath.startsWith("/admin/login")
          ? nextPath
          : "/admin";

      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Falha de conexão com o servidor. Tente novamente.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-between text-xs text-slate-300">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-white transition font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para a Loja Pública</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Acesso Criptografado SSL</span>
          </span>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/20">
          <div className="bg-blue-950 px-8 py-8 text-center border-b-4 border-emerald-500">
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto mb-4 p-2.5 shadow-inner">
              <img
                src="/images/icon.png"
                alt="Norte Médica"
                className="w-full h-full object-contain"
              />
            </div>
            <img
              src="/images/logo-white.png"
              alt="Norte Médica"
              className="h-8 mx-auto object-contain"
            />
            <p className="text-xs text-slate-300 mt-2.5 font-semibold tracking-wide uppercase">
              Central Administrativa &amp; Gestão Nacional
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-7 sm:p-8 space-y-5">
            <div>
              <h1 className="text-lg font-black text-slate-900">Acesso Restrito ao Gestor</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Informe suas credenciais corporativas para gerenciar produtos, fretes e pedidos.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-4 text-xs">
              <div>
                <label htmlFor="admin-user" className="block font-bold text-slate-700 mb-1.5">
                  Login Administrativo
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="admin-user"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Digite o login da loja"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-pass" className="block font-bold text-slate-700 mb-1.5">
                  Senha de Acesso
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    id="admin-pass"
                    type={showPass ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 p-0.5"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-950 hover:bg-blue-900 disabled:opacity-60 text-white font-extrabold py-3.5 px-6 rounded-xl text-xs uppercase tracking-wider shadow-lg transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>{loading ? "Validando Credenciais..." : "Entrar no Painel Administrativo"}</span>
            </button>

            <p className="text-[11px] text-center text-slate-400 pt-1">
              www.nortemedica.com.br • Painel Protegido com Sessão Segura
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white text-xs">
          Carregando autenticação...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
