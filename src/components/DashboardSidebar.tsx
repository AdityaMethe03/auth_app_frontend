import { useState } from "react";
import { hasPermission } from "@/auth/permissions";
import useAuth from "@/auth/store";
import {
  House,
  ShieldCheck,
  Users,
  Building2,
  UserRound,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { NavLink } from "react-router";
import LogoutAction from "@/components/LogoutAction";

const baseLinkClass =
  "flex shrink-0 items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5";

function DashboardSidebar() {
  const user = useAuth((state) => state.user);
  const [collapsed, setCollapsed] = useState(false);
  const links = [
    { to: "/dashboard", label: "Overview", icon: House, show: true, end: true },
    {
      to: "/dashboard/admin/tenants",
      label: "Tenants",
      icon: Building2,
      show: hasPermission(user, "TENANT:READ"),
    },
    {
      to: "/dashboard/admin/users",
      label: "Users",
      icon: Users,
      show: hasPermission(user, "USER:READ"),
    },
    {
      to: "/dashboard/admin/roles",
      label: "Roles",
      icon: ShieldCheck,
      show: hasPermission(user, "ROLE:READ"),
    },
    {
      to: "/dashboard/profile",
      label: "My profile",
      icon: UserRound,
      show: true,
    },
  ].filter((link) => link.show);

  return (
    <aside className={`border-b border-border bg-card/70 transition-[width] md:sticky md:top-14 md:h-[calc(100vh-3.5rem)] md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r ${collapsed ? "md:w-20" : "md:w-64"}`}>
      <div className={`flex items-center px-3 py-4 ${collapsed ? "justify-center" : "justify-between md:px-5 md:pb-4 md:pt-6"}`}>
        {!collapsed && (
          <div className="hidden min-w-0 md:block">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Workspace
            </p>
            <p className="mt-1 truncate text-sm font-medium">{user?.tenantId}</p>
          </div>
        )}
        <button
          type="button"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((current) => !current)}
          className="hidden h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-all duration-200 hover:bg-accent hover:text-foreground hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <button
          type="button"
          aria-label={collapsed ? "Show dashboard navigation" : "Hide dashboard navigation"}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((current) => !current)}
          className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm text-muted-foreground transition-all duration-200 hover:border-primary/50 hover:bg-accent hover:text-foreground hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          <span>{collapsed ? "Show menu" : "Hide menu"}</span>
        </button>
      </div>
      <nav
        aria-label="Dashboard navigation"
        className={`gap-2 overflow-x-auto px-3 pb-3 md:flex md:flex-col md:overflow-visible md:py-2 ${collapsed ? "hidden md:flex" : "flex"}`}
      >
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `${baseLinkClass} ${collapsed ? "md:justify-center md:px-0" : ""} ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm hover:border-primary/30 hover:bg-primary/90 hover:shadow-md hover:shadow-primary/20"
                  : "text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground hover:shadow-sm"
              }`
            }
          >
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className={collapsed ? "md:hidden" : ""}>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className={`${collapsed ? "hidden md:block" : "block"} border-t border-border px-3 py-3`}>
        <LogoutAction variant="menu" collapsed={collapsed} />
      </div>
    </aside>
  );
}

export default DashboardSidebar;
