import { NavLink } from "react-router-dom";
import {
  Plane,
  Hotel,
  MessageSquare,
  LayoutDashboard
} from "lucide-react";
import { cn } from "@/lib/utils";

const DashboardSidebar = () => {
  const navItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/flights", icon: Plane, label: "Flights" },
    { to: "/hotels", icon: Hotel, label: "Hotels" },
    { to: "/chat", icon: MessageSquare, label: "AI Assistant" },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-card border-r min-h-screen">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-foreground">Travel Hub</h2>
        <p className="text-sm text-muted-foreground">
          Plan your perfect trip
        </p>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "hover:bg-secondary text-foreground"
              )
            }
          >
            <item.icon className="h-5 w-5" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default DashboardSidebar;
