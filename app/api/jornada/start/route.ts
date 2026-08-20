import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isFinanceUnlocked } from "@/lib/finance-auth";
import { startSession } from "@/lib/work-sessions";

const schema = z.object({
  vehicle: z.string().max(60).optional(),
  odometerStart: z.number().nullable().optional(),
  incomeGoal: z.number().nullable().optional(),
});

export async function POST(req: NextRequest) {
  if (!(await isFinanceUnlocked())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = schema.parse(await req.json());
  const session = await startSession(body);
  return NextResponse.json({ session });
}
