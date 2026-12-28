import {
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  ClipboardCheck,
  Clock,
  LayoutDashboard,
  RotateCcw,
  Settings,
  Sparkles,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
  },
  {
    href: "/roadmap",
    label: "Daily Roadmap",
    shortLabel: "Roadmap",
    icon: CalendarDays,
  },
  {
    href: "/subjects",
    label: "Subject Progress",
    shortLabel: "Subjects",
    icon: BookOpen,
  },
  {
    href: "/study-log",
    label: "Daily Study Log",
    shortLabel: "Study Log",
    icon: Clock,
  },
  {
    href: "/numericals",
    label: "Numerical Tracker",
    shortLabel: "Numericals",
    icon: Calculator,
  },
  {
    href: "/mock-tests",
    label: "Mock Tests",
    shortLabel: "Mocks",
    icon: ClipboardCheck,
  },
  {
    href: "/revision",
    label: "Revision Manager",
    shortLabel: "Revision",
    icon: RotateCcw,
  },
  {
    href: "/ai-coach",
    label: "AI Study Coach",
    shortLabel: "AI Coach",
    icon: Sparkles,
  },
  {
    href: "/settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: Settings,
  },
];

export const HEADER_ICON = BarChart3;
