import { useState } from "react";
import { useNavigate } from "react-router";
import { CircleAlert, LogOut } from "lucide-react";
import useAuth from "@/auth/store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog";

type LogoutActionProps = {
  variant: "icon" | "menu";
  collapsed?: boolean;
};

function LogoutAction({ variant, collapsed = false }: LogoutActionProps) {
  const logout = useAuth((state) => state.logout);
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);

  async function confirmLogout() {
    await logout();
    setDialogOpen(false);
    navigate("/");
  }

  return (
    <>
      {variant === "icon" ? (
        <Button
          onClick={() => setDialogOpen(true)}
          size="icon"
          variant="outline"
          aria-label="Logout"
          title="Logout"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
        </Button>
      ) : (
        <button
          type="button"
          title={collapsed ? "Logout" : undefined}
          aria-label="Logout"
          onClick={() => setDialogOpen(true)}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground ${collapsed ? "md:justify-center md:px-0" : ""}`}
        >
          <LogOut aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span className={collapsed ? "md:hidden" : ""}>Logout</span>
        </button>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent showCloseButton={false} className="max-w-md gap-6 p-6 sm:max-w-md">
          <div className="flex items-center gap-3 pr-2">
            <CircleAlert
              aria-hidden="true"
              className="h-6 w-6 shrink-0 text-amber-500"
            />
            <p className="text-sm">Do you want to logout?</p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={() => void confirmLogout()}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default LogoutAction;
