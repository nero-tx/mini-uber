import { useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import MainLayout from "./layout/MainLayout";
import { AuthLayout } from "./layout/AuthLayout";
import { loginAction, registerAction } from "./actions";
import type { Session } from "./types/auth";
import { useAuth } from "./hooks/useAuth";

const createAppRouter = (setSession: (session: Session) => void) =>
  createBrowserRouter([
    {
      element: <AuthLayout />,
      children: [
        { path: "/login", element: <Login />, action: loginAction(setSession) },
        {
          path: "/register",
          element: <Register />,
          action: registerAction(setSession),
        },
      ],
    },
    {
      element: <MainLayout />,
      children: [{ path: "/", element: <Home /> }],
    },
    { path: "*", element: <NotFound /> },
  ]);

export function App() {
  const { setSession } = useAuth();
  const [router] = useState(() => createAppRouter(setSession));
  return <RouterProvider router={router} />;
}
