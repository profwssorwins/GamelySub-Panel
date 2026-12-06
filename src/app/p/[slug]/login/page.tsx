"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, Hash } from "lucide-react";
import { GamelyLogo } from "@/components/GamelyLogo";

interface PublicPanelInfo {
  id: string;
  slug: string;
  brandName: string;
  logoUrl: string;
  status: string;
}

export default function BrandedPanelLoginPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug || "";

  const [panelInfo, setPanelInfo] = useState<PublicPanelInfo | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [resellerId, setResellerId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/public/panel-config?slug=${encodeURIComponent(slug)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.panel) {
          setPanelInfo(d.panel);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true));
  }, [slug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "reseller", id: resellerId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Falha ao autenticar.");
      } else {
        router.replace(`/p/${slug}/panel`);
      }
    } catch {
      setError("Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05070b] text-zinc-400 text-sm">
        Sub-painel não encontrado.
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#05070b] px-4 relative overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.14),transparent_50%)]"
        aria-hidden="true"
      />

      <div className="w-full max-w-md bg-[#080b12]/90 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-8 shadow-2xl relative z-10">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="animate-gamely-float mb-3">
            <GamelyLogo
              size={48}
              showText={false}
              brandName={panelInfo?.brandName || "..."}
              logoUrl={panelInfo?.logoUrl || "/logogamely.png"}
            />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {panelInfo?.brandName || "Carregando..."}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Portal do Revendedor</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              ID do Revendedor
            </label>
            <div className="relative">
              <Hash className="h-4 w-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={resellerId}
                onChange={(e) => setResellerId(e.target.value)}
                placeholder="Ex: GM-A1B2C3D4"
                autoComplete="off"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900/90 border border-white/[0.08] text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {error && (
            <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium transition-all cursor-pointer"
          >
            {loading ? "Entrando..." : "Entrar no Painel"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
