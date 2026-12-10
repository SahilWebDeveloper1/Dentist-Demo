import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './layout/Layout'
import { AboutUs, Blog, BlogPost, BookAppointment, BookingConfirmation, ContactUs, DentalTreatments, DentistProfile, FAQs, Home, OurDentists, PatientReviews, PrivacyPolicy, SmileGallery, TermsAndConditions, TreatmentDetail, MedicalDisclaimer, NotFound } from './Pages'
import FloatingCallButton from "./components/FloatingCallButton";
import AdminLogin from './pages/admin/AdminLogin';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminReviews from './pages/admin/AdminReviews';
import AdminMessages from './pages/admin/AdminMessages';
import AdminSettings from './pages/admin/AdminSettings';
import AdminContent from './pages/admin/AdminContent';

const App = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/dentists" element={<OurDentists />} />
        <Route path="/dentists/:slug" element={<DentistProfile />} />
        <Route path="/treatments" element={<DentalTreatments />} />
        <Route path="/treatments/:slug" element={<TreatmentDetail />} />
        <Route path="/smile-gallery" element={<SmileGallery />} />
        <Route path="/reviews" element={<PatientReviews />} />
        <Route path="/book-appointment" element={<BookAppointment />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/faqs" element={<FAQs />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/medical-disclaimer" element={<MedicalDisclaimer />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/booking-confirmation" element={<BookingConfirmation />} />
        <Route path="*" element={<NotFound />} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedRoute allowedRoles={["super_admin", "receptionist"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="appointments" replace />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route element={<ProtectedRoute allowedRoles={["super_admin"]} />}>
              <Route path="content" element={<AdminContent />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>
        </Route>

      </Routes>
      <FloatingCallButton phoneNumber="+919810000000" displayLabel="Call Clinic" />
    </Layout>
  )
}

export default App