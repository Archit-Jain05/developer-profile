import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./styles/tokens.css";
import "./styles/base.css";
import PublicSite from "./components/public/PublicSite.jsx";
import ContactPage from "./components/public/ContactPage.jsx";
import { BlogIndex, BlogPost } from "./components/public/Blog.jsx";

// The home page opens with a scroll-driven scene, so a reload should start at
// the top, not wherever the browser remembers the visitor was.
if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

// The admin bundle is only downloaded when someone visits /admin.
const AdminApp = lazy(() => import("./components/admin/AdminApp.jsx"));

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicSite />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="*" element={<PublicSite />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
