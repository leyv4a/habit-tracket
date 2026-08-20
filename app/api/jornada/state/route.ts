import { NextResponse } from "next/server";
import { isFinanceUnlocked } from "@/lib/finance-auth";
import { getActiveSession, listSessionExpenses } from "@/lib/work-sessions";

export async function GET() {
  if (!(await isFinanceUnlocked())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const session = await getActiveSession();
  const expenses = session ? await listSessionExpenses(session.id) : [];
  return NextResponse.json({ session, expenses });
}
