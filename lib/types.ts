export type Priority = "alta" | "media" | "baja";
export type CheckStatus = "done" | "partial";
export type CategoryId =
  | "salud"
  | "ejercicio"
  | "trabajo"
  | "estudio"
  | "lectura"
  | "finanzas"
  | "desarrollo"
  | "otro";
export type IconKey =
  | "droplet"
  | "activity"
  | "book"
  | "moon"
  | "brain"
  | "coin"
  | "leaf"
  | "pen"
  | "sun"
  | "target";

export interface Habit {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  color: string;
  icon: IconKey;
  priority: Priority;
  weeklyGoal: number;
  startDate: string;
  endDate: string | null;
  active: boolean;
  /** Up to 3 optional reminder times, each "HH:MM" (24h). E.g. taking a
   * pill three times a day: ["15:00", "16:00", "17:00"]. */
  reminders: string[];
  createdAt: string;
  updatedAt: string;
}

export interface HabitInput {
  name: string;
  description?: string;
  category: CategoryId;
  color: string;
  icon: IconKey;
  priority: Priority;
  weeklyGoal: number;
  startDate?: string;
  endDate?: string | null;
  /** Max 3 "HH:MM" times. */
  reminders?: string[];
}

export interface HabitWithChecks extends Habit {
  checks: Record<string, CheckStatus>; // date (YYYY-MM-DD) -> status
}

export interface DashboardStats {
  total: number;
  completedToday: number;
  pendingToday: number;
  weeklyCompliance: number;
  currentStreak: number;
  bestStreak: number;
}
