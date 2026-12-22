import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { appRoutes } from "./app/routes";
import "./design-system/global.css";

const rootElement = document.getElementById("root");
if (rootElement === null) throw new Error("index.html is missing the #root element");

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={createBrowserRouter(appRoutes, { basename: import.meta.env.BASE_URL })} />
  </StrictMode>,
);
