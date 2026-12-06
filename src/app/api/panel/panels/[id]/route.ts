import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";
import {
  deletePanel,
  flushStore,
  sanitizePanel,
  updatePanel,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = {};

  if (typeof body?.brandName === "string" && body.brandName.trim()) {
    patch.brandName = body.brandName.trim();
  }
  if (typeof body?.domain === "string") {
    patch.domain = body.domain.trim().toLowerCase();
  }
  if (typeof body?.logoUrl === "string") {
    patch.logoUrl = body.logoUrl.trim() || "/logogamely.png";
  }
  if (
    ["blue", "emerald", "violet", "rose", "amber", "cyan"].includes(
      body?.accentColor
    )
  ) {
    patch.accentColor = body.accentColor;
  }
  if (typeof body?.useMasterCubyc === "boolean") {
    patch.useMasterCubyc = body.useMasterCubyc;
  }
  if (typeof body?.cubycApiUrl === "string" && body.cubycApiUrl.trim()) {
    patch.cubycApiUrl = body.cubycApiUrl.trim().replace(/\/+$/, "");
  }
  if (typeof body?.cubycApiKey === "string" && body.cubycApiKey.trim()) {
    patch.cubycApiKey = body.cubycApiKey.trim();
  }
  if (typeof body?.useMasterExpay === "boolean") {
    patch.useMasterExpay = body.useMasterExpay;
  }
  if (typeof body?.expayApiUrl === "string" && body.expayApiUrl.trim()) {
    patch.expayApiUrl = body.expayApiUrl.trim().replace(/\/+$/, "");
  }
  if (typeof body?.expayApiKey === "string" && body.expayApiKey.trim()) {
    patch.expayApiKey = body.expayApiKey.trim();
  }
  if (
    typeof body?.expayWebhookSecret === "string" &&
    body.expayWebhookSecret.trim()
  ) {
    patch.expayWebhookSecret = body.expayWebhookSecret.trim();
  }
  if (body?.defaultKeyPrice !== undefined) {
    const p = Number(body.defaultKeyPrice);
    if (Number.isFinite(p) && p >= 0) patch.defaultKeyPrice = p;
  }
  if (body?.status === "active" || body?.status === "suspended") {
    patch.status = body.status;
  }

  const updated = updatePanel(id, patch);
  if (!updated) {
    return NextResponse.json(
      { error: "Sub-painel não encontrado." },
      { status: 404 }
    );
  }
  await flushStore();
  return NextResponse.json({ panel: sanitizePanel(updated) });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdmin(req);
  if (denied) return denied;

  const { id } = await params;
  const ok = deletePanel(id);
  if (!ok) {
    return NextResponse.json(
      { error: "Sub-painel não encontrado." },
      { status: 404 }
    );
  }
  await flushStore();
  return NextResponse.json({ success: true });
}
