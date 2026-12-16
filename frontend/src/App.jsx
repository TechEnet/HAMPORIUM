
// EXACT PATH: frontend/src/App.jsx
// ACTION: REPLACE - CUSTOMER 360 FRONTEND V1
import { Component, Suspense, lazy, useEffect, useLayoutEffect } from "react";

import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout.jsx";

const loadAccountLayout = () => import("./layouts/AccountLayout.jsx");
const AccountLayout = lazy(loadAccountLayout);

const loadAdminLayout = () => import("./layouts/AdminLayout.jsx");
const AdminLayout = lazy(loadAdminLayout);

const loadPartnerLayout = () => import("./layouts/PartnerLayout.jsx");
const PartnerLayout = lazy(loadPartnerLayout);

const loadShowcaseLayout = () => import("./layouts/ShowcaseLayout.jsx");
const ShowcaseLayout = lazy(loadShowcaseLayout);

import ProtectedRoute from "./components/ProtectedRoute.jsx";

import PartnerRoute from "./components/PartnerRoute.jsx";

import PartnerReferralCapture from "./components/PartnerReferralCapture.jsx";

import { LocationProvider } from "./context/LocationContext.jsx";

import { PartnerProvider } from "./context/PartnerContext.jsx";
import CustomerActivityBridge from "./components/CustomerActivityBridge.jsx";

// Public

const loadHome = () => import("./pages/public/Home.jsx");
const Home = lazy(loadHome);

const loadGifts = () => import("./pages/public/Gifts.jsx");
const Gifts = lazy(loadGifts);

const loadCollection = () => import("./pages/public/Collection.jsx");
const Collection = lazy(loadCollection);

const loadProductDetails = () => import("./pages/public/ProductDetails.jsx");
const ProductDetails = lazy(loadProductDetails);

const loadCustomHamper = () => import("./pages/public/CustomHamper.jsx");
const CustomHamper = lazy(loadCustomHamper);

const loadHamperOne = () => import("./pages/public/HamperOne.jsx");
const HamperOne = lazy(loadHamperOne);

const loadEventPartners = () => import("./pages/public/EventPartners.jsx");
const EventPartners = lazy(loadEventPartners);

const loadCart = () => import("./pages/public/Cart.jsx");
const Cart = lazy(loadCart);

const loadCheckout = () => import("./pages/public/Checkout.jsx");
const Checkout = lazy(loadCheckout);

const loadOrderSuccess = () => import("./pages/public/OrderSuccess.jsx");
const OrderSuccess = lazy(loadOrderSuccess);

// Public contact page - accessible without login

const loadContact = () => import("./pages/public/Contact.jsx");
const Contact = lazy(loadContact);

// Customer auth

const loadLogin = () => import("./pages/auth/Login.jsx");
const Login = lazy(loadLogin);

const loadSignup = () => import("./pages/auth/Signup.jsx");
const Signup = lazy(loadSignup);

const loadVerifyEmail = () => import("./pages/auth/VerifyEmail.jsx");
const VerifyEmail = lazy(loadVerifyEmail);

const loadForgotPassword = () => import("./pages/auth/ForgotPassword.jsx");
const ForgotPassword = lazy(loadForgotPassword);

const loadVerifyOTP = () => import("./pages/auth/VerifyOTP.jsx");
const VerifyOTP = lazy(loadVerifyOTP);

// Partner auth / portal

const loadPartnerLogin = () => import("./pages/partner/Login.jsx");
const PartnerLogin = lazy(loadPartnerLogin);

const loadPartnerRegister = () => import("./pages/partner/Register.jsx");
const PartnerRegister = lazy(loadPartnerRegister);

const loadPartnerApplicationStatus = () => import("./pages/partner/ApplicationStatus.jsx");
const PartnerApplicationStatus = lazy(loadPartnerApplicationStatus);

const loadPartnerDashboard = () => import("./pages/partner/Dashboard.jsx");
const PartnerDashboard = lazy(loadPartnerDashboard);

const loadPartnerProjects = () => import("./pages/partner/Projects.jsx");
const PartnerProjects = lazy(loadPartnerProjects);

const loadPartnerProjectDetails = () => import("./pages/partner/ProjectDetails.jsx");
const PartnerProjectDetails = lazy(loadPartnerProjectDetails);

const loadPartnerShowcases = () => import("./pages/partner/Showcases.jsx");
const PartnerShowcases = lazy(loadPartnerShowcases);

const loadPartnerClientActions = () => import("./pages/partner/ClientActions.jsx");
const PartnerClientActions = lazy(loadPartnerClientActions);

const loadPartnerOrders = () => import("./pages/partner/Orders.jsx");
const PartnerOrders = lazy(loadPartnerOrders);

const loadPartnerCommissions = () => import("./pages/partner/Commissions.jsx");
const PartnerCommissions = lazy(loadPartnerCommissions);

const loadPartnerPayouts = () => import("./pages/partner/Payouts.jsx");
const PartnerPayouts = lazy(loadPartnerPayouts);

const loadPartnerSupply = () => import("./pages/partner/Supply.jsx");
const PartnerSupply = lazy(loadPartnerSupply);

const loadPartnerAnalytics = () => import("./pages/partner/Analytics.jsx");
const PartnerAnalytics = lazy(loadPartnerAnalytics);

const loadPartnerDocuments = () => import("./pages/partner/Documents.jsx");
const PartnerDocuments = lazy(loadPartnerDocuments);

const loadPartnerProfile = () => import("./pages/partner/Profile.jsx");
const PartnerProfile = lazy(loadPartnerProfile);

// Account

const loadAccountDashboard = () => import("./pages/account/Dashboard.jsx");
const AccountDashboard = lazy(loadAccountDashboard);

const loadProfile = () => import("./pages/account/Profile.jsx");
const Profile = lazy(loadProfile);

const loadAddresses = () => import("./pages/account/Addresses.jsx");
const Addresses = lazy(loadAddresses);

const loadOrders = () => import("./pages/account/Orders.jsx");
const Orders = lazy(loadOrders);

const loadOrderDetails = () => import("./pages/account/OrderDetails.jsx");
const OrderDetails = lazy(loadOrderDetails);

const loadPayments = () => import("./pages/account/Payments.jsx");
const Payments = lazy(loadPayments);

const loadPaymentDetails = () => import("./pages/account/PaymentDetails.jsx");
const PaymentDetails = lazy(loadPaymentDetails);


const loadMyReviews = () => import("./pages/account/MyReviews.jsx");
const MyReviews = lazy(loadMyReviews);

const loadSupport = () => import("./pages/account/support/Support.jsx");
const Support = lazy(loadSupport);

const loadSupportTicketDetails = () => import("./pages/account/support/SupportTicketDetails.jsx");
const SupportTicketDetails = lazy(loadSupportTicketDetails);

// Unified customer RFQ / quotation UI

const loadAccountRFQs = () => import("./pages/account/corporate/RFQs.jsx");
const AccountRFQs = lazy(loadAccountRFQs);

const loadAccountRFQDetails = () => import("./pages/account/corporate/RFQDetails.jsx");
const AccountRFQDetails = lazy(loadAccountRFQDetails);

const loadAccountQuotes = () => import("./pages/account/corporate/Quotes.jsx");
const AccountQuotes = lazy(loadAccountQuotes);

const loadAccountQuoteDetails = () => import("./pages/account/corporate/QuoteDetails.jsx");
const AccountQuoteDetails = lazy(loadAccountQuoteDetails);

// Admin

const loadAdminDashboard = () => import("./pages/admin/Dashboard.jsx");
const AdminDashboard = lazy(loadAdminDashboard);
const loadAdminCustomers = () => import("./pages/admin/customerIntelligence/Customers.jsx");
const AdminCustomers = lazy(loadAdminCustomers);
const loadAdminCustomerDetail = () => import("./pages/admin/customerIntelligence/CustomerDetail.jsx");
const AdminCustomerDetail = lazy(loadAdminCustomerDetail);

const loadProducts = () => import("./pages/admin/catalog/Products.jsx");
const Products = lazy(loadProducts);

const loadProductForm = () => import("./pages/admin/catalog/ProductForm.jsx");
const ProductForm = lazy(loadProductForm);

const loadCategories = () => import("./pages/admin/catalog/Categories.jsx");
const Categories = lazy(loadCategories);

const loadCollections = () => import("./pages/admin/catalog/Collections.jsx");
const Collections = lazy(loadCollections);

const loadComponents = () => import("./pages/admin/catalog/Components.jsx");
const Components = lazy(loadComponents);

const loadContainers = () => import("./pages/admin/catalog/Containers.jsx");
const Containers = lazy(loadContainers);

const loadProductMasterImport = () => import("./pages/admin/catalog/ProductMasterImport.jsx");
const ProductMasterImport = lazy(loadProductMasterImport);
const loadStudioHome = () => import("./pages/admin/studio/StudioHome.jsx");
const StudioHome = lazy(loadStudioHome);
const loadMarketingHome = () => import("./pages/admin/studio/MarketingHome.jsx");
const MarketingHome = lazy(loadMarketingHome);
const loadExcelImportHome = () => import("./pages/admin/studio/ExcelImportHome.jsx");
const ExcelImportHome = lazy(loadExcelImportHome);
const loadInventoryStudio = () => import("./pages/admin/studio/InventoryStudio.jsx");
const InventoryStudio = lazy(loadInventoryStudio);
const loadDemandStudio = () => import("./pages/admin/studio/DemandStudio.jsx");
const DemandStudio = lazy(loadDemandStudio);
const loadMarketingExcelSync = () => import("./pages/admin/studio/MarketingExcelSync.jsx");
const MarketingExcelSync = lazy(loadMarketingExcelSync);
const loadOccasionStudio = () => import("./pages/admin/studio/OccasionStudio.jsx");
const OccasionStudio = lazy(loadOccasionStudio);
const loadCampaignStudio = () => import("./pages/admin/studio/CampaignStudio.jsx");
const CampaignStudio = lazy(loadCampaignStudio);
const loadExcelFields = () => import("./pages/admin/studio/ExcelFields.jsx");
const ExcelFields = lazy(loadExcelFields);
const loadCatalogAudit = () => import("./pages/admin/studio/CatalogAudit.jsx");
const CatalogAudit = lazy(loadCatalogAudit);
const loadOccasionGifts = () => import("./pages/public/OccasionGifts.jsx");
const OccasionGifts = lazy(loadOccasionGifts);
const loadOccasions = () => import("./pages/public/Occasions.jsx");
const Occasions = lazy(loadOccasions);
const loadCampaignLanding = () => import("./pages/public/CampaignLanding.jsx");
const CampaignLanding = lazy(loadCampaignLanding);

const loadAdminMasterControl = () => import("./pages/admin/MasterControl.jsx");
const AdminMasterControl = lazy(loadAdminMasterControl);

const loadAdminOrders = () => import("./pages/admin/orders/Orders.jsx");
const AdminOrders = lazy(loadAdminOrders);

const loadAdminOrderDetails = () => import("./pages/admin/orders/OrderDetails.jsx");
const AdminOrderDetails = lazy(loadAdminOrderDetails);

const loadAdminPayments = () => import("./pages/admin/payments/Payments.jsx");
const AdminPayments = lazy(loadAdminPayments);

const loadAdminPaymentDetails = () => import("./pages/admin/payments/PaymentDetails.jsx");
const AdminPaymentDetails = lazy(loadAdminPaymentDetails);

const loadAdminRFQs = () => import("./pages/admin/rfq/RFQs.jsx");
const AdminRFQs = lazy(loadAdminRFQs);

const loadAdminRFQDetails = () => import("./pages/admin/rfq/RFQDetails.jsx");
const AdminRFQDetails = lazy(loadAdminRFQDetails);

const loadAdminQuotes = () => import("./pages/admin/quotes/Quotes.jsx");
const AdminQuotes = lazy(loadAdminQuotes);

const loadAdminQuoteDetails = () => import("./pages/admin/quotes/QuoteDetails.jsx");
const AdminQuoteDetails = lazy(loadAdminQuoteDetails);

const loadAdminApprovals = () => import("./pages/admin/Approvals.jsx");
const AdminApprovals = lazy(loadAdminApprovals);

const loadAdminCorporate = () => import("./pages/admin/corporate/Corporate.jsx");
const AdminCorporate = lazy(loadAdminCorporate);

const loadAdminCorporateDetails = () => import("./pages/admin/corporate/CorporateDetails.jsx");
const AdminCorporateDetails = lazy(loadAdminCorporateDetails);



const loadAdminSearchAnalytics = () => import("./pages/admin/analytics/SearchAnalytics.jsx");
const AdminSearchAnalytics = lazy(loadAdminSearchAnalytics);

const loadAdminPartners = () => import("./pages/admin/partners/Partners.jsx");
const AdminPartners = lazy(loadAdminPartners);

const loadAdminPartnerDetails = () => import("./pages/admin/partners/PartnerDetails.jsx");
const AdminPartnerDetails = lazy(loadAdminPartnerDetails);

const loadAdminProduction = () => import("./pages/admin/Production.jsx");
const AdminProduction = lazy(loadAdminProduction);

const loadAdminFulfilment = () => import("./pages/admin/Fulfilment.jsx");
const AdminFulfilment = lazy(loadAdminFulfilment);

const loadAdminCommissions = () => import("./pages/admin/Commissions.jsx");
const AdminCommissions = lazy(loadAdminCommissions);

const loadAdminPayouts = () => import("./pages/admin/Payouts.jsx");
const AdminPayouts = lazy(loadAdminPayouts);

const loadAdminPartnerShowcases = () => import("./pages/admin/PartnerShowcases.jsx");
const AdminPartnerShowcases = lazy(loadAdminPartnerShowcases);


const loadAdminReviews = () => import("./pages/admin/Reviews.jsx");
const AdminReviews = lazy(loadAdminReviews);

const loadAdminSupportTickets = () => import("./pages/admin/support/SupportTickets.jsx");
const AdminSupportTickets = lazy(loadAdminSupportTickets);

const loadAdminSupportTicketDetails = () => import("./pages/admin/support/SupportTicketDetails.jsx");
const AdminSupportTicketDetails = lazy(loadAdminSupportTicketDetails);

// Secure public showcase

const loadShowcaseAccess = () => import("./pages/showcase/ShowcaseAccess.jsx");
const ShowcaseAccess = lazy(loadShowcaseAccess);

const loadShowcaseView = () => import("./pages/showcase/ShowcaseView.jsx");
const ShowcaseView = lazy(loadShowcaseView);

// Each route has its own loading boundary, so the public header/footer and
// providers do not disappear when a new page chunk is being downloaded.
class RouteLoadBoundary extends Component {
  state = { failed: false, resetKey: this.props.resetKey };
  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.resetKey ? { failed: false, resetKey: props.resetKey } : null;
  }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error("Route load failed:", error); }
  render() {
    if (this.state.failed) return (
      <div role="alert" className="flex min-h-[48vh] flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="text-sm">Unable to open this page.</p>
        <button type="button" className="rounded-lg bg-[#403A32] px-5 py-3 text-sm text-white" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    );
    return this.props.children;
  }
}
const RouteLoading = () => (
  <div role="status" aria-busy="true" className="flex min-h-[48vh] items-center justify-center gap-3 text-sm text-[#403A32]">
    <span aria-hidden="true" className="h-5 w-5 rounded-full border-2 border-[#B79B6A] border-r-transparent motion-safe:animate-spin" />
    Loading…
  </div>
);
const LazyRoute = ({ page: Page }) => {
  const { pathname } = useLocation();

  // Home must suspend at PublicLayout, not here. This keeps the homepage
  // footer out of the first paint until the actual Home chunk has committed.
  if (Page === Home) {
    return (
      <RouteLoadBoundary resetKey={pathname}>
        <Page />
        <HomeFirstPaintScroll />
      </RouteLoadBoundary>
    );
  }

  return <RouteLoadBoundary resetKey={pathname}><Suspense fallback={<RouteLoading />}><Page /></Suspense></RouteLoadBoundary>;
};
const renderRoute = (page) => <LazyRoute page={page} />;

// Prefetch code ONLY, never prices, stock, private data or protected routes.
// A short intent delay avoids downloads for links briefly crossed by a pointer.
const publicPrefetch = new Map([
  ["/gifts", loadGifts], ["/custom-hamper", loadCustomHamper],
  ["/hamper-one", loadHamperOne], ["/event-partners", loadEventPartners],
]);
const warmedRoutes = new Set();
const RouteIntentPrefetch = () => {
  useEffect(() => {
    let timer = 0;
    const cancel = () => { window.clearTimeout(timer); timer = 0; };
    const getLoader = (event) => {
      const connection = navigator.connection;
      if (connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType || "")) return null;
      const anchor = event.target?.closest?.("a[href]");
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return null;
      let url;
      try { url = new URL(anchor.href, window.location.href); } catch { return null; }
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return null;
      const path = url.pathname.replace(/\/$/, "") || "/";
      return publicPrefetch.get(path) || (/^\/products\/[^/]+$/.test(path) ? loadProductDetails : null);
    };
    const schedule = (event) => {
      if (event.type === "pointerover" && event.pointerType === "touch") return;
      const loader = getLoader(event);
      cancel();
      if (!loader || warmedRoutes.has(loader)) return;
      timer = window.setTimeout(() => {
        warmedRoutes.add(loader);
        loader().catch(() => warmedRoutes.delete(loader));
      }, event.type === "focusin" ? 0 : 120);
    };
    document.addEventListener("pointerover", schedule, { passive: true });
    document.addEventListener("pointerout", cancel, { passive: true });
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", cancel);
    return () => {
      cancel();
      document.removeEventListener("pointerover", schedule);
      document.removeEventListener("pointerout", cancel);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", cancel);
    };
  }, []);
  return null;
};

// Navigation resets must be instant and synchronous, not a visible animation.
const resetPageScroll = () => {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  const targets = new Set([
    document.scrollingElement,
    document.getElementById("root"),
    ...document.querySelectorAll("main, [role='main']"),
  ]);
  for (const element of targets) {
    if (element && (element.scrollTop || element.scrollLeft)) {
      element.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }
};

const ScrollToTop = () => {
  const location = useLocation();
  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);
  useLayoutEffect(() => {
    resetPageScroll();
  }, [location.pathname, location.search, location.hash, location.key]);
  return null;
};

// Runs only when Home's actual Suspense content commits, before paint.
// No timeout, repeated scroll listener or forced scroll after the page is ready.
const HomeFirstPaintScroll = () => {
  useLayoutEffect(() => {
    resetPageScroll();
  }, []);
  return null;
};

const NotFound = () => (

  <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6">

    <div className="text-center">

      <h1 className="text-7xl font-bold text-[#F26522]">404</h1>

      <p className="mt-4 text-xl font-semibold">Page not found</p>

      <p className="mt-2 text-gray-500">The page you are looking for does not exist.</p>

    </div>

  </div>

);

const App = () => (

  <LocationProvider>

    <ScrollToTop />
    <RouteIntentPrefetch />

    <PartnerReferralCapture />
    <CustomerActivityBridge />

    <Routes>

      <Route element={<PublicLayout />}>

        <Route index element={renderRoute(Home)} />

        <Route path="/gifts" element={renderRoute(Gifts)} />

        <Route path="/collections/:slug" element={renderRoute(Collection)} />
        <Route path="/occasions" element={renderRoute(Occasions)} />
        <Route path="/occasions/:slug" element={renderRoute(OccasionGifts)} />
        <Route path="/campaigns/:slug" element={renderRoute(CampaignLanding)} />

        <Route path="/products/:slug" element={renderRoute(ProductDetails)} />

        <Route path="/custom-hamper" element={renderRoute(CustomHamper)} />

        <Route path="/hamper-one" element={renderRoute(HamperOne)} />

        <Route path="/event-partners" element={renderRoute(EventPartners)} />

        <Route path="/contact" element={renderRoute(Contact)} />

        <Route path="/partners" element={<Navigate to="/event-partners" replace />} />

        <Route path="/corporate" element={<Navigate to="/custom-hamper?mode=bulk&purpose=corporate" replace />} />


        <Route path="/diwali" element={<Navigate to="/gifts?category=diwali-hampers" replace />} />

        <Route path="/login" element={renderRoute(Login)} />

        <Route path="/signup" element={renderRoute(Signup)} />

        <Route path="/verify-email" element={renderRoute(VerifyEmail)} />

        <Route path="/forgot-password" element={renderRoute(ForgotPassword)} />

        <Route path="/verify-otp" element={renderRoute(VerifyOTP)} />

        <Route path="/partner/login" element={renderRoute(PartnerLogin)} />

        <Route path="/partner/register" element={renderRoute(PartnerRegister)} />

      </Route>

      <Route element={<ProtectedRoute />}>

        <Route element={<PublicLayout />}>

          <Route path="/cart" element={renderRoute(Cart)} />

          <Route path="/checkout" element={renderRoute(Checkout)} />

          <Route path="/order-success/:orderId" element={renderRoute(OrderSuccess)} />

        </Route>

        <Route path="/account" element={renderRoute(AccountLayout)}>

          <Route index element={renderRoute(AccountDashboard)} />

          <Route path="profile" element={renderRoute(Profile)} />

          <Route path="addresses" element={renderRoute(Addresses)} />

          <Route path="orders" element={renderRoute(Orders)} />

          <Route path="orders/:orderId" element={renderRoute(OrderDetails)} />

          <Route path="payments" element={renderRoute(Payments)} />

          <Route path="payments/:paymentId" element={renderRoute(PaymentDetails)} />

          <Route path="notifications" element={<Navigate to="/account" replace />} />


          <Route path="reviews" element={renderRoute(MyReviews)} />

          <Route path="support" element={renderRoute(Support)} />

          <Route path="support/:ticketId" element={renderRoute(SupportTicketDetails)} />

          <Route path="rfqs" element={<Navigate to="/account/corporate/rfqs" replace />} />

          <Route path="quotes" element={<Navigate to="/account/corporate/quotes" replace />} />

          <Route path="corporate" element={<Navigate to="/account/corporate/rfqs" replace />} />

          <Route path="corporate/campaigns" element={<Navigate to="/account/corporate/rfqs" replace />} />

          <Route path="corporate/campaigns/:id" element={<Navigate to="/account/corporate/rfqs" replace />} />

          <Route path="corporate/campaigns/:id/recipients" element={<Navigate to="/account/corporate/rfqs" replace />} />

          <Route path="corporate/rfqs" element={renderRoute(AccountRFQs)} />

          <Route path="corporate/rfqs/new" element={<Navigate to="/custom-hamper?mode=bulk" replace />} />

          <Route path="corporate/rfqs/:id" element={renderRoute(AccountRFQDetails)} />

          <Route path="corporate/quotes" element={renderRoute(AccountQuotes)} />

          <Route path="corporate/quotes/:id" element={renderRoute(AccountQuoteDetails)} />









          <Route path="partner" element={<Navigate to="/event-partners" replace />} />

        </Route>

      </Route>

      <Route element={<PartnerRoute requireApproved={false} />}>

        <Route path="/partner" element={<PartnerProvider>{renderRoute(PartnerLayout)}</PartnerProvider>}>

          <Route index element={renderRoute(PartnerDashboard)} />

          <Route path="status" element={renderRoute(PartnerApplicationStatus)} />

          <Route path="projects" element={renderRoute(PartnerProjects)} />

          <Route path="projects/:id" element={renderRoute(PartnerProjectDetails)} />

          <Route path="showcases" element={renderRoute(PartnerShowcases)} />

          <Route path="client-actions" element={renderRoute(PartnerClientActions)} />

          <Route path="orders" element={renderRoute(PartnerOrders)} />

          <Route path="commissions" element={renderRoute(PartnerCommissions)} />

          <Route path="payouts" element={renderRoute(PartnerPayouts)} />

          <Route path="supply" element={renderRoute(PartnerSupply)} />

          <Route path="analytics" element={renderRoute(PartnerAnalytics)} />

          <Route path="documents" element={renderRoute(PartnerDocuments)} />

          <Route path="profile" element={renderRoute(PartnerProfile)} />

        </Route>

      </Route>

      <Route element={<ProtectedRoute allowedRoles={["admin", "operations"]} />}>

        <Route path="/admin" element={renderRoute(AdminLayout)}>

          <Route index element={renderRoute(AdminDashboard)} />
          <Route path="customers" element={renderRoute(AdminCustomers)} />
          <Route path="customers/:customerId" element={renderRoute(AdminCustomerDetail)} />

          <Route path="analytics/search" element={renderRoute(AdminSearchAnalytics)} />

          <Route path="catalog/products" element={renderRoute(Products)} />

          <Route path="catalog/products/new" element={renderRoute(ProductForm)} />

          <Route path="catalog/products/:productId/edit" element={renderRoute(ProductForm)} />

          <Route path="catalog/categories" element={renderRoute(Categories)} />

          <Route path="catalog/collections" element={renderRoute(Collections)} />

          <Route path="catalog/components" element={renderRoute(Components)} />

          <Route path="catalog/containers" element={renderRoute(Containers)} />

          <Route path="catalog/product-master-import" element={renderRoute(ProductMasterImport)} />
          <Route path="studio" element={renderRoute(StudioHome)} />
          <Route path="studio/marketing" element={renderRoute(MarketingHome)} />
          <Route path="studio/import" element={renderRoute(ExcelImportHome)} />
          <Route path="studio/inventory" element={renderRoute(InventoryStudio)} />
          <Route path="studio/demand" element={renderRoute(DemandStudio)} />
          <Route path="studio/occasions" element={renderRoute(OccasionStudio)} />
          <Route path="studio/campaigns" element={renderRoute(CampaignStudio)} />
          <Route path="studio/excel-sync" element={renderRoute(MarketingExcelSync)} />
          <Route path="studio/excel-fields" element={renderRoute(ExcelFields)} />
          <Route path="studio/audit" element={renderRoute(CatalogAudit)} />

          <Route path="master-control" element={renderRoute(AdminMasterControl)} />

          <Route path="orders" element={renderRoute(AdminOrders)} />

          <Route path="orders/:orderId" element={renderRoute(AdminOrderDetails)} />

          <Route path="payments" element={renderRoute(AdminPayments)} />

          <Route path="payments/:paymentId" element={renderRoute(AdminPaymentDetails)} />


          <Route path="reviews" element={renderRoute(AdminReviews)} />

          <Route path="support" element={renderRoute(AdminSupportTickets)} />

          <Route path="support/:ticketId" element={renderRoute(AdminSupportTicketDetails)} />

          <Route path="rfqs" element={renderRoute(AdminRFQs)} />

          <Route path="rfqs/:id" element={renderRoute(AdminRFQDetails)} />

          <Route path="quotes" element={renderRoute(AdminQuotes)} />

          <Route path="quotes/:id" element={renderRoute(AdminQuoteDetails)} />

          <Route path="approvals" element={renderRoute(AdminApprovals)} />

          <Route path="corporate" element={renderRoute(AdminCorporate)} />

          <Route path="corporate/:id" element={renderRoute(AdminCorporateDetails)} />



          <Route path="partners" element={renderRoute(AdminPartners)} />

          <Route path="partners/:id" element={renderRoute(AdminPartnerDetails)} />

          <Route path="partner-showcases" element={renderRoute(AdminPartnerShowcases)} />

          <Route path="commissions" element={renderRoute(AdminCommissions)} />

          <Route path="payouts" element={renderRoute(AdminPayouts)} />

          <Route path="production" element={renderRoute(AdminProduction)} />

          <Route path="fulfilment" element={renderRoute(AdminFulfilment)} />

        </Route>

      </Route>

      <Route path="/showcase/:token" element={renderRoute(ShowcaseLayout)}>

        <Route index element={renderRoute(ShowcaseAccess)} />

        <Route path="view" element={renderRoute(ShowcaseView)} />

      </Route>

      <Route path="*" element={<NotFound />} />

    </Routes>

  </LocationProvider>

);

export default App;
