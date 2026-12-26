import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, createHashRouter, RouterProvider } from "react-router";
import { appRoutes } from "./app/routes";
import "./design-system/global.css";

const rootElement = document.getElementById("root");
if (rootElement === null) throw new Error("index.html is missing the #root element");

// Opened from a file there is no server to answer /rank or /play/..., so the one-file build keeps
// the page address after a "#" (file:///.../lit-arcade.html#/rank).
const router = import.meta.env.VITE_SINGLE_FILE === "1" ? createHashRouter(appRoutes) : createBrowserRouter(appRoutes, { basename: import.meta.env.BASE_URL });

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
