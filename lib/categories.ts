import { CategoryId } from "./types";

export const CATEGORIES: { id: CategoryId; name: string }[] = [
  { id: "salud", name: "Salud" },
  { id: "ejercicio", name: "Ejercicio" },
  { id: "trabajo", name: "Trabajo" },
  { id: "estudio", name: "Estudio" },
  { id: "lectura", name: "Lectura" },
  { id: "finanzas", name: "Finanzas" },
  { id: "desarrollo", name: "Desarrollo personal" },
  { id: "otro", name: "Otro" },
];

export const SWATCHES = [
  "#0A0A0A",
  "#3D5A80",
  "#3E7A5C",
  "#A97A21",
  "#B0453E",
  "#6B6B68",
];

export function categoryName(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? "Otro";
}
