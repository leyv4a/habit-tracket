import {
  Droplet,
  Activity,
  BookOpen,
  Moon,
  Brain,
  Coins,
  Leaf,
  PenLine,
  Sun,
  Target,
  type LucideIcon,
} from "lucide-react";
import { IconKey } from "./types";

export const ICON_MAP: Record<IconKey, LucideIcon> = {
  droplet: Droplet,
  activity: Activity,
  book: BookOpen,
  moon: Moon,
  brain: Brain,
  coin: Coins,
  leaf: Leaf,
  pen: PenLine,
  sun: Sun,
  target: Target,
};

export const ICON_KEYS = Object.keys(ICON_MAP) as IconKey[];
