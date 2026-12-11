import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Spinner } from '@/components/ui/primitives';
import { ScrollToTop } from '@/components/ScrollToTop';

const Landing = lazy(() => import('@/pages/Landing'));
const Features = lazy(() => import('@/pages/Features'));
const Demo = lazy(() => import('@/pages/Demo'));
const Pricing = lazy(() => import('@/pages/Pricing'));
const Login = lazy(() => import('@/pages/auth/Login'));
const Register = lazy(() => import('@/pages/auth/Register'));
const Docs = lazy(() => import('@/pages/Docs'));
const Contact = lazy(() => import('@/pages/Contact'));
const DashboardLayout = lazy(() => import('@/components/layout/DashboardLayout'));
const Dashboard = lazy(() => import('@/pages/app/Dashboard'));
const Monitors = lazy(() => import('@/pages/app/Monitors'));
const Settings = lazy(() => import('@/pages/app/Settings'));
const Subscription = lazy(() => import('@/pages/app/Subscription'));
const Admin = lazy(() => import('@/pages/app/Admin'));

export default function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Suspense fallback={<Spinner />}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/features" element={<Features />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/docs/:section" element={<Docs />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="monitors" element={<Monitors />} />
          <Route path="settings" element={<Settings />} />
          <Route path="subscription" element={<Subscription />} />
          <Route path="admin" element={<Admin />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-950 text-center">
      <p className="font-display text-7xl font-semibold gradient-text">404</p>
      <p className="text-ink-400">This page drifted out of orbit.</p>
      <a href="/" className="text-sm font-medium text-accent-400 hover:text-accent-300">
        Return home →
      </a>
    </div>
  );
}
