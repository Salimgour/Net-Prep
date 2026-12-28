import {
  BarChart3,
  BookOpen,
  Calculator,
  CalendarDays,
  ClipboardCheck,
  Clock,
  Code2,
  LayoutDashboard,
  RotateCcw,
  Settings,
  Sparkles,
} from "lucide-react";

export type NavSection = "NET CS & JRF" | "Skill Tracks" | "Workspace";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
  section: NavSection;
  badge?: string;
}

export const NAV_SECTIONS: NavSection[] = [
  "NET CS & JRF",
  "Skill Tracks",
  "Workspace",
];

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Dashboard",
    shortLabel: "Home",
    icon: LayoutDashboard,
    section: "NET CS & JRF",
  },
  {
    href: "/roadmap",
    label: "Daily Roadmap",
    shortLabel: "Roadmap",
    icon: CalendarDays,
    section: "NET CS & JRF",
  },
  {
    href: "/subjects",
    label: "Subject Progress",
    shortLabel: "Subjects",
    icon: BookOpen,
    section: "NET CS & JRF",
  },
  {
    href: "/study-log",
    label: "Daily Study Log",
    shortLabel: "Study Log",
    icon: Clock,
    section: "NET CS & JRF",
  },
  {
    href: "/numericals",
    label: "Numerical Tracker",
    shortLabel: "Numericals",
    icon: Calculator,
    section: "NET CS & JRF",
  },
  {
    href: "/mock-tests",
    label: "Mock Tests",
    shortLabel: "Mocks",
    icon: ClipboardCheck,
    section: "NET CS & JRF",
  },
  {
    href: "/revision",
    label: "Revision Manager",
    shortLabel: "Revision",
    icon: RotateCcw,
    section: "NET CS & JRF",
  },
  // Reusable Coding & Skill Tracks panel (Java DSA, future Python / SQL / Web Dev / Aptitude)
  {
    href: "/dsa",
    label: "DSA Practice",
    shortLabel: "DSA",
    icon: Code2,
    section: "Skill Tracks",
    badge: "Java",
  },
  // Platform-wide workspace tools
  {
    href: "/ai-coach",
    label: "AI Study Coach",
    shortLabel: "AI Coach",
    icon: Sparkles,
    section: "Workspace",
  },
  {
    href: "/settings",
    label: "Settings",
    shortLabel: "Settings",
    icon: Settings,
    section: "Workspace",
  },
];

export const HEADER_ICON = BarChart3;
