import {
  Activity,
  AlertTriangle,
  Bot,
  Box,
  FileText,
  GitBranch,
  Home,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Tag,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  grid: LayoutGrid,
  inbox: Inbox,
  users: Users,
  box: Box,
  layers: Layers,
  tag: Tag,
  bot: Bot,
  image: ImageIcon,
  file: FileText,
  target: Target,
  home: Home,
  menu: Menu,
  search: Search,
  route: GitBranch,
  settings: Settings,
  shield: ShieldCheck,
  activity: Activity,
  alert: AlertTriangle,
  server: Server,
  logout: LogOut,
};

export function AdminIcon({ name, className = "h-4 w-4" }: { name: string; className?: string }) {
  const IconComponent = ICONS[name] ?? LayoutGrid;
  return <IconComponent className={className} strokeWidth={1.75} aria-hidden="true" />;
}
