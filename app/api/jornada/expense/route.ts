import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isFinanceUnlocked } from "@/lib/finance-auth";
import { addWorkExpense } from "@/lib/work-sessions";
import { WorkExpenseCategory } from "@/lib/finance-types";

const schema = z.object({
  sessionId: z.string(),
  category: z.string(),
  amount: z.number().min(0).optional(),
  paymentMethod: z.string().optional(),
  description: z.string().max(200).optional(),
  odometer: z.number().nullable().optional(),
  liters: z.number().nullable().optional(),
  pricePerLiter: z.number().nullable().optional(),
  gasStation: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  if (!(await isFinanceUnlocked())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = schema.parse(await req.json());
  const expense = await addWorkExpense(body.sessionId, {
    ...body,
    category: body.category as WorkExpenseCategory,
  });
  return NextResponse.json({ expense });
}
