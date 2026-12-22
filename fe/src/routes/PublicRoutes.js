import { previewOnly } from "../api/config";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTES } from "./routePaths";
import { useAuth } from "../context/AuthContext";

function PublicRoutes() {
  const { token, loading } = useAuth();
  const location = useLocation();

  if (previewOnly) {
    return (
      <main className="min-h-screen grid place-items-center bg-[#f9f5ed] px-6 text-center">
        <section>
          <h1 className="text-3xl font-semibold">CostumeHUB</h1>
          <p className="my-5">Bản xem trước chưa kết nối máy chủ nên chưa thể đăng nhập hoặc đăng ký.</p>
          <Link className="underline" to={ROUTES.HOME}>Về trang chủ</Link>
        </section>
      </main>
    );
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  const authOnlyRoutes = [
    ROUTES.LOGIN,
    ROUTES.REGISTER,
    ROUTES.VERIFY,
    ROUTES.FORGOTPASSWORD,
    ROUTES.RESETPASSWORD,
  ];

  if (token && !authOnlyRoutes.includes(location.pathname)) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <Outlet />;
}

export default PublicRoutes;