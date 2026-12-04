import { NextResponse } from "next/server";
import { runChecks } from "@/lib/server/status";

export const dynamic = "force-dynamic";

export async function GET() {
  const checks = await runChecks();
  const ok = checks.every((c) => c.state !== "fail");
  return NextResponse.json({ ok, checks }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
