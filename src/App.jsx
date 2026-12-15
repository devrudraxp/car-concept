import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { GarageProvider } from "@/components/GarageProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import MainLayout, { ScrollToTop } from "@/layouts/MainLayout";
import HomePage from "@/pages/HomePage";
import ProductsPage from "@/pages/ProductsPage";
import CarDetailPage from "@/pages/CarDetailPage";
import AboutPage from "@/pages/AboutPage";
import ComparePage from "@/pages/ComparePage";
import ContactPage from "@/pages/ContactPage";
import EmiPage from "@/pages/EmiPage";
import FaqPage from "@/pages/FaqPage";
import JournalPage from "@/pages/JournalPage";
import ArticlePage from "@/pages/ArticlePage";
import PrivacyPage from "@/pages/PrivacyPage";
import ServicesPage from "@/pages/ServicesPage";
import TestimonialsPage from "@/pages/TestimonialsPage";
import WishlistPage from "@/pages/WishlistPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import AdminPage from "@/pages/AdminPage";
import NotFoundPage from "@/pages/NotFoundPage";

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <GarageProvider>
            <ScrollToTop />
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/cars/:slug" element={<CarDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/emi-calculator" element={<EmiPage />} />
              <Route path="/faqs" element={<FaqPage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/journal/:slug" element={<ArticlePage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/testimonials" element={<TestimonialsPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </GarageProvider>
      </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
