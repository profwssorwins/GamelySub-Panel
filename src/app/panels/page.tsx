"use client";

import React, { useEffect, useState } from "react";
import PanelShell from "@/components/PanelShell";
import {
  Layers,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Power,
  Trash2,
  Globe,
  AlertCircle,
} from "lucide-react";

interface SanitizedPanel {
  id: string;
  slug: string;
  domain: string;
  brandName: string;
  logoUrl: string;
  accentColor: string;
  useMasterCubyc: boolean;
  cubycApiUrl: string;
  cubycApiKeyMasked: string;
  hasCubycApiKey: boolean;
  useMasterExpay: boolean;
  expayApiKeyMasked: string;
  hasExpayApiKey: boolean;
  defaultKeyPrice: number;
  status: "active" | "suspended";
  createdAt: string;
}

export default function PanelsPage() {
  const [panels, setPanels] = useState<SanitizedPanel[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Form
  const [brandName, setBrandName] = useState("");
  const [slug, setSlug] = useState("");
  const [domain, setDomain] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [defaultKeyPrice, setDefaultKeyPrice] = useState("2.50");
  const [useMasterCubyc, setUseMasterCubyc] = useState(true);
  const [cubycApiUrl, setCubycApiUrl] = useState("https://cubyc.com.br");
  const [cubycApiKey, setCubycApiKey] = useState("");
  const [useMasterExpay, setUseMasterExpay] = useState(true);
  const [expayApiKey, setExpayApiKey] = useState("");
  const [creating, setCreating] = useState(false);

  async function loadPanels() {
    setLoading(true);
    try {
      const res = await fetch("/api/panel/panels", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data?.panels)) {
        setPanels(data.panels);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPanels();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      const res = await fetch("/api/panel/panels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName,
          slug: slug.trim() || undefined,
          domain: domain.trim() || undefined,
          logoUrl: logoUrl.trim() || undefined,
          defaultKeyPrice: Number(defaultKeyPrice) || 2.5,
          useMasterCubyc,
          ...(useMasterCubyc
            ? {}
            : { cubycApiUrl: cubycApiUrl.trim(), cubycApiKey: cubycApiKey.trim() }),
          useMasterExpay,
          ...(useMasterExpay ? {} : { expayApiKey: expayApiKey.trim() }),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Erro ao criar sub-painel.");
      } else {
        setBrandName("");
        setSlug("");
        setDomain("");
        setLogoUrl("");
        setCubycApiKey("");
        setExpayApiKey("");
        setUseMasterCubyc(true);
        setUseMasterExpay(true);
        await loadPanels();
      }
    } catch {
      setError("Erro de rede ao criar sub-painel.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(p: SanitizedPanel) {
    await fetch(`/api/panel/panels/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: p.status === "active" ? "suspended" : "active",
      }),
    });
    await loadPanels();
  }

  async function handleDelete(p: SanitizedPanel) {
    if (!window.confirm(`Excluir sub-painel "${p.brandName}"?`)) return;
    await fetch(`/api/panel/panels/${p.id}`, { method: "DELETE" });
    await loadPanels();
  }

  function getPortalUrl(p: SanitizedPanel) {
    if (p.domain) {
      return `https://${p.domain}/p/${p.slug}/login`;
    }
    if (typeof window !== "undefined") {
      return `${window.location.origin}/p/${p.slug}/login`;
    }
    return `https://gamelykeys.com/p/${p.slug}/login`;
  }

  async function copyText(tag: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(tag);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <PanelShell
      title="Sub-painéis White-Label"
      subtitle="Divida e crie novos painéis independentes com marca, logo e infraestrutura própria ou compartilhada"
    >
      <div className="space-y-6">
        {/* Criar novo sub-painel */}
        <div className="bg-[#080b12] border border-zinc-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/15 text-blue-400">
              <Plus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">
                Criar Novo Sub-painel
              </h2>
              <p className="text-xs text-zinc-400">
                Cada sub-painel gera um portal exclusivo em <code>/p/slug/login</code>
              </p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Nome da Marca *
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Ex: AlphaKeys"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Slug da URL (opcional)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="Ex: alphakeys"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white font-mono placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Domínio Próprio (opcional)
                </label>
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="Ex: alphakeys.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Preço Padrão Key (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={defaultKeyPrice}
                  onChange={(e) => setDefaultKeyPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                URL da Logo (opcional — padrão usa logo Gamely)
              </label>
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://.../logo.png"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* Cubyc config */}
              <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/80 p-3.5 space-y-2.5">
                <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useMasterCubyc}
                    onChange={(e) => setUseMasterCubyc(e.target.checked)}
                    className="rounded border-zinc-700"
                  />
                  Usar minha infraestrutura Cubyc principal
                </label>
                {!useMasterCubyc && (
                  <div className="space-y-2">
                    <input
                      type="url"
                      value={cubycApiUrl}
                      onChange={(e) => setCubycApiUrl(e.target.value)}
                      placeholder="URL Cubyc (https://cubyc.com.br)"
                      className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                    />
                    <input
                      type="password"
                      value={cubycApiKey}
                      onChange={(e) => setCubycApiKey(e.target.value)}
                      placeholder="API Key Cubyc dedicada (cy_...)"
                      className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                    />
                  </div>
                )}
              </div>

              {/* ExPay config */}
              <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/80 p-3.5 space-y-2.5">
                <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useMasterExpay}
                    onChange={(e) => setUseMasterExpay(e.target.checked)}
                    className="rounded border-zinc-700"
                  />
                  Usar meu gateway ExPay Brasil principal
                </label>
                {!useMasterExpay && (
                  <input
                    type="password"
                    value={expayApiKey}
                    onChange={(e) => setExpayApiKey(e.target.value)}
                    placeholder="X-API-Key ExPay dedicada deste painel"
                    className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white"
                  />
                )}
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium cursor-pointer"
            >
              {creating ? "Criando Sub-painel..." : "Criar Sub-painel"}
            </button>
          </form>
        </div>

        {/* Lista de Sub-painéis */}
        <div className="bg-[#080b12] border border-zinc-800/80 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-400" />
              <h3 className="text-sm font-semibold text-white">
                Sub-painéis Criados ({panels.length})
              </h3>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              Carregando sub-painéis...
            </div>
          ) : panels.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              Nenhum sub-painel criado ainda. Crie acima para dividir sua operação em outras marcas.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5">
              {panels.map((p) => {
                const portalUrl = getPortalUrl(p);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl bg-zinc-950/70 border border-zinc-800/80 p-4 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.logoUrl || "/logogamely.png"}
                          alt={p.brandName}
                          className="w-10 h-10 rounded-xl object-contain bg-black/60 border border-blue-500/30 p-0.5"
                        />
                        <div>
                          <div className="font-semibold text-white text-sm flex items-center gap-2">
                            {p.brandName}
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full ${
                                p.status === "active"
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-rose-500/15 text-rose-300"
                              }`}
                            >
                              {p.status === "active" ? "Ativo" : "Suspenso"}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-zinc-400 mt-0.5">
                            {p.id} · /p/{p.slug}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-zinc-400 space-y-1">
                      {p.domain && (
                        <div className="flex items-center gap-1.5 text-blue-300">
                          <Globe className="h-3.5 w-3.5" />
                          {p.domain}
                        </div>
                      )}
                      <div>
                        Cubyc:{" "}
                        <span className="text-zinc-200">
                          {p.useMasterCubyc ? "Infraestrutura Principal" : "API Dedicada"}
                        </span>{" "}
                        · ExPay:{" "}
                        <span className="text-zinc-200">
                          {p.useMasterExpay ? "Principal" : "Dedicada"}
                        </span>
                      </div>
                      <div>
                        Preço padrão: <span className="text-white">R$ {p.defaultKeyPrice.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-800/80">
                      <a
                        href={`/p/${p.slug}/login`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Abrir Portal
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(`url-${p.id}`, portalUrl)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 cursor-pointer"
                      >
                        {copiedId === `url-${p.id}` ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        Copiar Link
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(p)}
                        title={p.status === "active" ? "Suspender" : "Ativar"}
                        className="ml-auto p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 cursor-pointer"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        title="Excluir"
                        className="p-1.5 rounded-xl bg-zinc-900 hover:bg-rose-500/20 border border-zinc-800 text-zinc-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PanelShell>
  );
}
