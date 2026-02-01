import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import ProtectedAdminRoute from "@/components/auth/ProtectedAdminRoute";
import PublicLayout from "@/components/layout/PublicLayout";

// Public pages
import Index from "@/pages/Index";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Portfolio from "@/pages/Portfolio";
import Knowledge from "@/pages/Knowledge";
import Profile from "@/pages/Profile";
import MandatoryPage from "@/pages/MandatoryPage";
import NotFound from "@/pages/NotFound";
import ServerError from "@/pages/ServerError";

// Admin pages
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminSetup from "@/pages/admin/AdminSetup";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminOverview from "@/pages/admin/AdminOverview";
import AdminPlants from "@/pages/admin/AdminPlants";
import AdminPlantForm from "@/pages/admin/AdminPlantForm";
import AdminCategories from "@/pages/admin/AdminCategories";
import AdminCustomers from "@/pages/admin/AdminCustomers";
import AdminStatistics from "@/pages/admin/AdminStatistics";
import AdminSettings from "@/pages/admin/AdminSettings";
import AdminSiteSettings from "@/pages/admin/AdminSiteSettings";
import AdminHeroSections from "@/pages/admin/AdminHeroSections";
import AdminPageContent from "@/pages/admin/AdminPageContent";
import AdminContentEditor from "@/pages/admin/AdminContentEditor";
import AdminArticles from "@/pages/admin/AdminArticles";
import AdminArticleEditor from "@/pages/admin/AdminArticleEditor";
import AdminMandatoryPages from "@/pages/admin/AdminMandatoryPages";

// Auth pages
import Register from "@/pages/auth/Register";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";

/**
 * AnimatedRoutes Component
 * 
 * Wraps all application routes with AnimatePresence to enable
 * smooth page transitions. The location key ensures animations
 * trigger on route changes.
 * 
 * Benefits:
 * - Seamless navigation experience
 * - Centralized transition configuration
 * - Easy to customize per-route animations
 */
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {/* Public Routes - wrapped with sidebar-aware layout */}
        <Route path="/" element={<PublicLayout><Index /></PublicLayout>} />
        <Route path="/produk" element={<PublicLayout><Products /></PublicLayout>} />
        <Route path="/produk/:id" element={<PublicLayout><ProductDetail /></PublicLayout>} />
        <Route path="/portofolio" element={<PublicLayout><Portfolio /></PublicLayout>} />
        <Route path="/knowledge" element={<PublicLayout><Knowledge /></PublicLayout>} />
        <Route path="/profile" element={<PublicLayout><Profile /></PublicLayout>} />
        <Route path="/page/:slug" element={<PublicLayout><MandatoryPage /></PublicLayout>} />

        {/* Auth Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/setup" element={<AdminSetup />} />
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="plants" element={<AdminPlants />} />
          <Route path="plants/new" element={<AdminPlantForm />} />
          <Route path="plants/:id" element={<AdminPlantForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="articles" element={<AdminArticles />} />
          <Route path="articles/:id" element={<AdminArticleEditor />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="statistics" element={<AdminStatistics />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="site-settings" element={<AdminSiteSettings />} />
          <Route path="hero-sections" element={<AdminHeroSections />} />
          <Route path="page-content" element={<AdminPageContent />} />
          <Route path="content-editor" element={<AdminContentEditor />} />
          <Route path="mandatory-pages" element={<AdminMandatoryPages />} />
        </Route>

        {/* Error Pages */}
        <Route path="/500" element={<ServerError />} />

        {/* Catch-all Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

export default AnimatedRoutes;
