import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isFinanceUnlocked } from "@/lib/finance-auth";
import { finishSession } from "@/lib/work-sessions";

const schema = z.object({
  sessionId: z.string(),
  odometerEnd: z.number().nullable().optional(),
  cashIncome: z.number().min(0).default(0),
  cardIncome: z.number().min(0).default(0),
  transferIncome: z.number().min(0).default(0),
  otherIncome: z.number().min(0).default(0),
});

export async function POST(req: NextRequest) {
  if (!(await isFinanceUnlocked())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = schema.parse(await req.json());
  const session = await finishSession(body.sessionId, body);
  return NextResponse.json({ session });
}
