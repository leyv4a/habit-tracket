export type AccountType =
  | "efectivo"
  | "bancaria"
  | "debito"
  | "credito"
  | "ahorros"
  | "inversiones"
  | "otra";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export type TxKind = "income" | "expense" | "transfer";

export interface FinCategory {
  id: string;
  name: string;
  kind: "income" | "expense";
  icon: string;
  color: string;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  kind: TxKind;
  amount: number;
  description: string;
  categoryId: string | null;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  accountId: string;
  toAccountId: string | null;
  paymentMethod: string;
  note: string;
  createdAt: string;
}

export interface TransactionInput {
  kind: TxKind;
  amount: number;
  description?: string;
  categoryId?: string | null;
  date?: string;
  time?: string;
  accountId: string;
  toAccountId?: string | null;
  paymentMethod?: string;
  note?: string;
}

export type WorkExpenseCategory =
  | "gasolina"
  | "agua"
  | "comida"
  | "estacionamiento"
  | "caseta"
  | "lavado"
  | "mantenimiento"
  | "telefono"
  | "otro";

export interface WorkExpense {
  id: string;
  sessionId: string;
  amount: number;
  category: WorkExpenseCategory;
  time: string;
  paymentMethod: string;
  description: string;
  odometer: number | null;
  liters: number | null;
  pricePerLiter: number | null;
  gasStation: string | null;
  createdAt: string;
}

export interface WorkSession {
  id: string;
  date: string;
  startTime: string;
  endTime: string | null;
  vehicle: string;
  odometerStart: number | null;
  odometerEnd: number | null;
  incomeGoal: number | null;
  cashIncome: number;
  cardIncome: number;
  transferIncome: number;
  otherIncome: number;
  status: "active" | "finished";
  createdAt: string;
  updatedAt: string;
}

export interface SessionMetrics {
  durationMinutes: number | null;
  km: number | null;
  totalExpense: number;
  totalIncome: number;
  netProfit: number;
  incomePerHour: number | null;
  profitPerHour: number | null;
  incomePerKm: number | null;
  expensePerKm: number | null;
  profitPerKm: number | null;
}
