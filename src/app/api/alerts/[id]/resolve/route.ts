import { resolveOptionAAlert } from "@/lib/mysql-option-b";

export const dynamic = "force-dynamic";

export async function PATCH(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const alertId = Number(id);
  if (!Number.isInteger(alertId) || alertId <= 0) {
    return Response.json({ error: "Invalid alert id." }, { status: 400 });
  }

  const resolved = await resolveOptionAAlert(alertId);
  return Response.json({ ok: true, resolved });
}
