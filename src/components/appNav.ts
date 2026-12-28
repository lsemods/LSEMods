import {
  BookOpen,
  CalendarRange,
  HeartHandshake,
  MessagesSquare,
  type LucideIcon,
} from "lucide-react";

export const NAV_LINKS: readonly {
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/builder", label: "Degree Planner", icon: CalendarRange },
  { href: "/community", label: "Community", icon: MessagesSquare },
  { href: "/support", label: "Support us", icon: HeartHandshake },
];
