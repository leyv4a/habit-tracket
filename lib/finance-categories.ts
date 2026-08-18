import {
  UtensilsCrossed,
  ShoppingCart,
  Fuel,
  Bus,
  Home,
  Zap,
  HeartPulse,
  Clapperboard,
  Shirt,
  Smartphone,
  Utensils,
  Repeat,
  GraduationCap,
  Plane,
  CreditCard,
  MoreHorizontal,
  Briefcase,
  Car,
  Laptop,
  Store,
  TrendingUp,
  HandCoins,
  type LucideIcon,
} from "lucide-react";

export const FIN_ICON_MAP: Record<string, LucideIcon> = {
  "utensils-crossed": UtensilsCrossed,
  "shopping-cart": ShoppingCart,
  fuel: Fuel,
  bus: Bus,
  home: Home,
  zap: Zap,
  "heart-pulse": HeartPulse,
  clapperboard: Clapperboard,
  shirt: Shirt,
  smartphone: Smartphone,
  utensils: Utensils,
  repeat: Repeat,
  "graduation-cap": GraduationCap,
  plane: Plane,
  "credit-card": CreditCard,
  briefcase: Briefcase,
  car: Car,
  laptop: Laptop,
  store: Store,
  "trending-up": TrendingUp,
  "hand-coins": HandCoins,
  other: MoreHorizontal,
};

export const FIN_ICON_KEYS = Object.keys(FIN_ICON_MAP) as (keyof typeof FIN_ICON_MAP)[];

export interface DefaultCategory {
  name: string;
  kind: "income" | "expense";
  icon: string;
  color: string;
}

// Sections 5 of the spec. Colors reuse the app's existing muted palette
// (no new hues) — category identity comes from the icon, not a rainbow.
export const DEFAULT_EXPENSE_CATEGORIES: DefaultCategory[] = [
  { name: "Comida", icon: "utensils", color: "#A97A21" },
  { name: "Supermercado", icon: "shopping-cart", color: "#A97A21" },
  { name: "Gasolina", icon: "fuel", color: "#B0453E" },
  { name: "Transporte", icon: "bus", color: "#3D5A80" },
  { name: "Vivienda", icon: "home", color: "#3E7A5C" },
  { name: "Servicios", icon: "zap", color: "#A97A21" },
  { name: "Salud", icon: "heart-pulse", color: "#B0453E" },
  { name: "Entretenimiento", icon: "clapperboard", color: "#3D5A80" },
  { name: "Ropa", icon: "shirt", color: "#6B6B68" },
  { name: "Tecnología", icon: "smartphone", color: "#3D5A80" },
  { name: "Restaurantes", icon: "utensils-crossed", color: "#A97A21" },
  { name: "Suscripciones", icon: "repeat", color: "#6B6B68" },
  { name: "Educación", icon: "graduation-cap", color: "#3E7A5C" },
  { name: "Viajes", icon: "plane", color: "#3D5A80" },
  { name: "Deudas", icon: "credit-card", color: "#B0453E" },
  { name: "Otros", icon: "other", color: "#6B6B68" },
].map((c) => ({ ...c, kind: "expense" as const }));

export const DEFAULT_INCOME_CATEGORIES: DefaultCategory[] = [
  { name: "Salario", icon: "briefcase", color: "#3E7A5C" },
  { name: "Uber", icon: "car", color: "#3E7A5C" },
  { name: "DiDi", icon: "car", color: "#3E7A5C" },
  { name: "InDrive", icon: "car", color: "#3E7A5C" },
  { name: "Freelance", icon: "laptop", color: "#3E7A5C" },
  { name: "Negocio", icon: "store", color: "#3E7A5C" },
  { name: "Ventas", icon: "trending-up", color: "#3E7A5C" },
  { name: "Propinas", icon: "hand-coins", color: "#3E7A5C" },
  { name: "Otros", icon: "other", color: "#6B6B68" },
].map((c) => ({ ...c, kind: "income" as const }));

export const WORK_EXPENSE_CATEGORIES: { id: string; name: string; icon: string }[] = [
  { id: "gasolina", name: "Gasolina", icon: "fuel" },
  { id: "agua", name: "Agua", icon: "utensils" },
  { id: "comida", name: "Comida", icon: "utensils-crossed" },
  { id: "estacionamiento", name: "Estacionamiento", icon: "car" },
  { id: "caseta", name: "Caseta", icon: "bus" },
  { id: "lavado", name: "Lavado", icon: "zap" },
  { id: "mantenimiento", name: "Mantenimiento", icon: "car" },
  { id: "telefono", name: "Teléfono", icon: "smartphone" },
  { id: "otro", name: "Otro", icon: "other" },
];

export const ACCOUNT_TYPES: { id: string; name: string }[] = [
  { id: "efectivo", name: "Efectivo" },
  { id: "bancaria", name: "Cuenta bancaria" },
  { id: "debito", name: "Débito" },
  { id: "credito", name: "Crédito" },
  { id: "ahorros", name: "Ahorros" },
  { id: "inversiones", name: "Inversiones" },
  { id: "otra", name: "Otra" },
];
