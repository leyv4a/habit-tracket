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

export interface Budget {
  id: string;
  categoryId: string | null; // null = presupuesto mensual general
  amount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Debt {
  id: string;
  name: string;
  creditor: string;
  originalAmount: number;
  currentBalance: number;
  interestRate: number | null;
  monthlyPayment: number | null;
  dueDay: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreditCard {
  id: string;
  name: string;
  limitAmount: number;
  balance: number;
  cutDay: number | null;
  paymentDay: number | null;
  minPayment: number | null;
  noInterestPayment: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingDay: number;
  categoryId: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NetWorthSnapshot {
  assets: number;
  liabilities: number;
  netWorth: number;
  accountsTotal: number;
  savingsTotal: number;
  debtsTotal: number;
  creditCardsTotal: number;
}

export interface NetWorthPoint {
  date: string;
  netWorth: number;
  assets: number;
  liabilities: number;
}

export interface NotificationPrefs {
  remindExpense: boolean;
  remindFinishJornada: boolean;
  remindDailyGoal: boolean;
  remindBudget: boolean;
  remindCardPayment: boolean;
  remindSavings: boolean;
  remindDebt: boolean;
}

export interface FinAlert {
  id: string;
  kind:
    | "expense"
    | "finish_jornada"
    | "daily_goal"
    | "budget"
    | "card_payment"
    | "savings"
    | "debt";
  message: string;
  severity: "info" | "warning";
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  progressLabel?: string;
}

export interface XpSummary {
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  title: string;
}

export interface MonthPoint {
  month: string;
  label: string;
  value: number;
}

export interface SessionStatsSummary {
  count: number;
  totalIncome: number;
  totalExpense: number;
  totalProfit: number;
  totalHours: number;
  totalKm: number;
  avgProfitPerHour: number | null;
  avgProfitPerKm: number | null;
  bestSession: { date: string; profit: number } | null;
  worstSession: { date: string; profit: number } | null;
}
