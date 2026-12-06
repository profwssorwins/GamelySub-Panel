import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";
import {
  createPanel,
  flushStore,
  listPanels,
  sanitizePanel,
} from "@/lib/store";
import { PanelAccentColor } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_ACCENTS: PanelAccentColor[] = [
  "blue",
  "emerald",
  "violet",
  "rose",
  "amber",
  "cyan",
];

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  return NextResponse.json({
    panels: listPanels().map(sanitizePanel),
  });
}

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const brandName =
    typeof body?.brandName === "string" ? body.brandName.trim() : "";

  if (!brandName) {
    return NextResponse.json(
      { error: "Nome da marca do sub-painel é obrigatório." },
      { status: 400 }
    );
  }

  const accentColor: PanelAccentColor = ALLOWED_ACCENTS.includes(
    body?.accentColor
  )
    ? body.accentColor
    : "blue";

  const panel = createPanel({
    brandName,
    slug: typeof body?.slug === "string" ? body.slug : undefined,
    domain: typeof body?.domain === "string" ? body.domain : undefined,
    logoUrl: typeof body?.logoUrl === "string" ? body.logoUrl : undefined,
    accentColor,
    useMasterCubyc: body?.useMasterCubyc !== false,
    cubycApiUrl:
      typeof body?.cubycApiUrl === "string" ? body.cubycApiUrl : undefined,
    cubycApiKey:
      typeof body?.cubycApiKey === "string" ? body.cubycApiKey : undefined,
    useMasterExpay: body?.useMasterExpay !== false,
    expayApiUrl:
      typeof body?.expayApiUrl === "string" ? body.expayApiUrl : undefined,
    expayApiKey:
      typeof body?.expayApiKey === "string" ? body.expayApiKey : undefined,
    expayWebhookSecret:
      typeof body?.expayWebhookSecret === "string"
        ? body.expayWebhookSecret
        : undefined,
    defaultKeyPrice:
      body?.defaultKeyPrice !== undefined
        ? Number(body.defaultKeyPrice)
        : undefined,
  });

  await flushStore();
  return NextResponse.json({ panel: sanitizePanel(panel) }, { status: 201 });
}
