import {
  BookOpenIcon,
  BotIcon,
  BrainIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarDaysIcon,
  CameraIcon,
  ChartBarIcon,
  CodeIcon,
  CoffeeIcon,
  CompassIcon,
  DollarSignIcon,
  DumbbellIcon,
  FileTextIcon,
  FlagIcon,
  FlameIcon,
  FolderIcon,
  GiftIcon,
  GlobeIcon,
  GraduationCapIcon,
  HeartIcon,
  HouseIcon,
  KeyRoundIcon,
  LayersIcon,
  LightbulbIcon,
  ListChecksIcon,
  MailIcon,
  MegaphoneIcon,
  MessageCircleIcon,
  MusicIcon,
  NotebookPenIcon,
  PaletteIcon,
  PenToolIcon,
  PinIcon,
  PlaneIcon,
  PuzzleIcon,
  RocketIcon,
  ShoppingCartIcon,
  SparklesIcon,
  SproutIcon,
  StarIcon,
  TargetIcon,
  TrophyIcon,
  UsersIcon,
  UtensilsIcon,
  VideoIcon,
  WrenchIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";

/** Iconos disponibles para las páginas (lucide-react). */
export const PAGE_ICONS: Record<string, LucideIcon> = {
  "file-text": FileTextIcon,
  "notebook-pen": NotebookPenIcon,
  "book-open": BookOpenIcon,
  folder: FolderIcon,
  layers: LayersIcon,
  pin: PinIcon,
  "list-checks": ListChecksIcon,
  "calendar-days": CalendarDaysIcon,
  target: TargetIcon,
  flag: FlagIcon,
  rocket: RocketIcon,
  lightbulb: LightbulbIcon,
  sparkles: SparklesIcon,
  brain: BrainIcon,
  bot: BotIcon,
  code: CodeIcon,
  "pen-tool": PenToolIcon,
  palette: PaletteIcon,
  briefcase: BriefcaseIcon,
  building: BuildingIcon,
  users: UsersIcon,
  "message-circle": MessageCircleIcon,
  mail: MailIcon,
  megaphone: MegaphoneIcon,
  "chart-bar": ChartBarIcon,
  "dollar-sign": DollarSignIcon,
  "shopping-cart": ShoppingCartIcon,
  house: HouseIcon,
  heart: HeartIcon,
  star: StarIcon,
  flame: FlameIcon,
  zap: ZapIcon,
  sprout: SproutIcon,
  globe: GlobeIcon,
  plane: PlaneIcon,
  compass: CompassIcon,
  "graduation-cap": GraduationCapIcon,
  dumbbell: DumbbellIcon,
  utensils: UtensilsIcon,
  coffee: CoffeeIcon,
  music: MusicIcon,
  video: VideoIcon,
  camera: CameraIcon,
  gift: GiftIcon,
  trophy: TrophyIcon,
  puzzle: PuzzleIcon,
  wrench: WrenchIcon,
  "key-round": KeyRoundIcon,
};

/** Tintes: color del icono y del fondo de su ficha. */
export const ICON_COLORS = {
  gray: { fg: "text-slate-500 dark:text-slate-300", bg: "bg-slate-500/12", swatch: "bg-slate-400" },
  violet: { fg: "text-violet-600 dark:text-violet-300", bg: "bg-violet-500/14", swatch: "bg-violet-500" },
  blue: { fg: "text-blue-600 dark:text-blue-300", bg: "bg-blue-500/14", swatch: "bg-blue-500" },
  cyan: { fg: "text-cyan-600 dark:text-cyan-300", bg: "bg-cyan-500/14", swatch: "bg-cyan-500" },
  green: { fg: "text-emerald-600 dark:text-emerald-300", bg: "bg-emerald-500/14", swatch: "bg-emerald-500" },
  amber: { fg: "text-amber-600 dark:text-amber-300", bg: "bg-amber-500/16", swatch: "bg-amber-500" },
  orange: { fg: "text-orange-600 dark:text-orange-300", bg: "bg-orange-500/14", swatch: "bg-orange-500" },
  rose: { fg: "text-rose-600 dark:text-rose-300", bg: "bg-rose-500/14", swatch: "bg-rose-500" },
} as const;

export type IconColor = keyof typeof ICON_COLORS;
export const ICON_KEYS = Object.keys(PAGE_ICONS);
export const COLOR_KEYS = Object.keys(ICON_COLORS) as IconColor[];

/** Valor guardado: "nombre" o "nombre:color". Cualquier otra cosa (p. ej. emojis antiguos) se ignora. */
export function parseIcon(value: string | null | undefined): { name: string; color: IconColor } | null {
  if (!value) return null;
  const [name, color] = value.split(":");
  if (!PAGE_ICONS[name]) return null;
  return { name, color: (COLOR_KEYS as string[]).includes(color) ? (color as IconColor) : "gray" };
}

export function sanitizeIcon(value: string | null | undefined): string | null {
  const parsed = parseIcon(value);
  return parsed ? `${parsed.name}:${parsed.color}` : null;
}
