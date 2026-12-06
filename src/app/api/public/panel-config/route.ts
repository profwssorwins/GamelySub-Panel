import { NextResponse } from "next/server";
import {
  findPanelByDomain,
  findPanelBySlug,
  getEffectiveSettings,
  hydrateStore,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await hydrateStore();
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug")?.trim();
  const host =
    searchParams.get("host")?.trim() || req.headers.get("host") || "";

  let panel = slug ? findPanelBySlug(slug) : undefined;
  if (!panel && host) {
    panel = findPanelByDomain(host);
  }

  if (!panel) {
    if (slug) {
      return NextResponse.json(
        { error: "Sub-painel não encontrado." },
        { status: 404 }
      );
    }
    const base = getEffectiveSettings();
    return NextResponse.json({
      panel: {
        id: "default",
        slug: "gamely",
        brandName: base.brandName || "Gamely",
        logoUrl: "/logogamely.png",
        accentColor: "blue",
        status: "active",
      },
    });
  }

  return NextResponse.json({
    panel: {
      id: panel.id,
      slug: panel.slug,
      brandName: panel.brandName,
      logoUrl: panel.logoUrl || "/logogamely.png",
      accentColor: panel.accentColor,
      status: panel.status,
    },
  });
}
