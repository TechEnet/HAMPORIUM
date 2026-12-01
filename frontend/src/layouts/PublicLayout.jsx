import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";

// Reserve a full viewport while the Home code chunk downloads. Footer is
// inside the same Suspense boundary, so it cannot paint before Home is ready.
const PublicPageLoading = () => (
  <main
    role="status"
    aria-busy="true"
    className="flex min-h-screen flex-1 items-center justify-center gap-3 bg-[#FAF8F4] text-sm text-[#403A32]"
    style={{ minHeight: "100svh", overflowAnchor: "none" }}
  >
    <span aria-hidden="true" className="h-5 w-5 rounded-full border-2 border-[#B79B6A] border-r-transparent motion-safe:animate-spin" />
    Loading…
  </main>
);

const PublicLayout = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div
      className="flex min-h-screen flex-col bg-white"
      style={isHome ? { overflowAnchor: "none" } : undefined}
    >
      <Header />

      <Suspense fallback={<PublicPageLoading />}>
        <main className="flex-1">
          <Outlet />
        </main>

        <Footer />
      </Suspense>
    </div>
  );
};

export default PublicLayout;
