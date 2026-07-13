import { checkMySqlConnection } from "@/lib/mysql-option-b";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const mysql = await checkMySqlConnection();
    return Response.json({ ok: true, database: "mysql", ...mysql });
  } catch {
    return Response.json({ ok: false, database: "mysql", configured: true, connected: false }, { status: 500 });
  }
}
