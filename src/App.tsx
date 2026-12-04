import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PageShell } from "./components/Shell";
import { useT } from "./lib/i18n";
import { metaFor } from "@shared/i18n";
import AssistantPage from "./pages/Assistant";
import ExplorePage from "./pages/Explore";
import ComparePage from "./pages/Compare";
import BudgetPage from "./pages/Budget";
import WishlistPage from "./pages/Wishlist";
import AuthPage from "./pages/Auth";
import CartPage from "./pages/Cart";
import OrdersPage from "./pages/Orders";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  const { t, language } = useT();

  useEffect(() => {
    const meta = metaFor(language);
    document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", meta.description);
  }, [language]);
  return (
    <PageShell>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to="/assistant" replace />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/budget" element={<BudgetPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="*"
          element={
            <div className="mx-auto max-w-md py-20 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">404</p>
              <h1 className="mt-2 font-display text-3xl font-semibold">{t("notfound.title")}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{t("notfound.desc")}</p>
            </div>
          }
        />
      </Routes>
    </PageShell>
  );
}
