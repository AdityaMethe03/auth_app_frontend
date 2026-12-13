import { Button } from "./ui/button";
import { NavLink } from "react-router";
import useAuth from "@/auth/store";
import { House } from "lucide-react";
import LogoutAction from "@/components/LogoutAction";

function Navbar() {
  const checkLogin = useAuth((state) => state.checkLogin);
  const user = useAuth((state) => state.user);
  // const roleLabel = (user?.roles ?? [])
  //   .map((role) =>
  //     role
  //       .toLowerCase()
  //       .split("_")
  //       .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  //       .join(" "),
  //   )
  //   .join(", ");

  return (
    <nav className="sticky top-0 z-50 flex min-h-14 w-full flex-col items-center justify-between gap-4 border-b border-border bg-background px-5 py-3 md:h-14 md:flex-row md:gap-6 md:py-0">
      {/* brand */}
      <div className="font-semibold items-center flex gap-2">
        <span className="inline-block text-center h-6 w-6 rounded-md bg-gradient-to-r from-primary to-primary/40">
          {"A"}
        </span>
        {checkLogin() ? (
          <NavLink to={"/dashboard"} className="text-base tracking-tight">
            Auth App
          </NavLink>
        ) : (
          <span className="text-base tracking-tight">Auth App</span>
        )}
      </div>

      <div className="flex items-center gap-4 self-end md:self-auto">
        {checkLogin() ? (
          <>
            <div className="flex max-w-64 flex-col items-end leading-tight">
              <span className="max-w-full truncate text-sm text-muted-foreground">
                Welcome, {user?.name} [ {user?.roles || "None assigned"} ]
              </span>
              {/*<span className="max-w-full truncate text-xs text-muted-foreground/80">*/}
              {/*  Role: {roleLabel || "None assigned"}*/}
              {/*</span>*/}
            </div>

            <span aria-hidden="true" className="h-6 border-l border-border" />
            <LogoutAction variant="icon" />
          </>
        ) : (
          <>
            <NavLink
              to="/"
              aria-label="Home"
              title="Home"
              className={({ isActive }) =>
                `inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-foreground ${
                  isActive ? "bg-accent text-foreground" : "text-muted-foreground"
                }`
              }
            >
              <House aria-hidden="true" className="h-5 w-5" />
              <span className="sr-only">Home</span>
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `text-sm transition-colors hover:text-foreground ${
                  isActive ? "font-semibold text-foreground" : "text-muted-foreground"
                }`
              }
            >
              About
            </NavLink>
            <NavLink
              to="/services"
              className={({ isActive }) =>
                `text-sm transition-colors hover:text-foreground ${
                  isActive ? "font-semibold text-foreground" : "text-muted-foreground"
                }`
              }
            >
              Services
            </NavLink>
            <NavLink to="/login">
              {({ isActive }) => (
                <Button
                  size="sm"
                  className="cursor-pointer"
                  variant="outline"
                  style={isActive ? { backgroundColor: "#fff", borderColor: "#fff", color: "#000" } : undefined}
                >
                  Login
                </Button>
              )}
            </NavLink>
            <NavLink to="/signup">
              {({ isActive }) => (
                <Button
                  size="sm"
                  className="cursor-pointer"
                  variant="outline"
                  style={isActive ? { backgroundColor: "#fff", borderColor: "#fff", color: "#000" } : undefined}
                >
                  Signup
                </Button>
              )}
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
