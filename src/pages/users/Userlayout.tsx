import { useEffect } from "react";
import useAuth from "@/auth/store";
import { Navigate, Outlet } from "react-router";
import { Spinner } from "@/components/ui/spinner";

function Userlayout() {
  const checkLogin = useAuth((state) => state.checkLogin);
  const authInitialized = useAuth((state) => state.authInitialized);
  const restoreSession = useAuth((state) => state.restoreSession);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  if (!authInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (checkLogin())
    return (
      <div>
        <Outlet />
      </div>
    );
  else return <Navigate to={"/login"} />;
}

export default Userlayout;
