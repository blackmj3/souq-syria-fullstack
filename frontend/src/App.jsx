import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Home from './pages/Home';
import Posts from './pages/Posts';
import PostDetails from './pages/PostDetails';
import CreatePost from './pages/CreatePost';
import Auth from './pages/Auth';
import MyPosts from './pages/MyPosts';
import Requests from './pages/Requests';
import Profile from './pages/Profile';
import AdminReports from './pages/AdminReports';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;

/* انتقال الصفحات: المفتاح بيتغيّر مع كل صفحة، وصفحتا الدخول والتسجيل بنفس المفتاح
   حتى ما تنعاد تحميل الصفحة وتنكسر حركة التبديل بينهم */
function AnimatedRoutes() {
  const location = useLocation();
  const key = ['/login', '/register'].includes(location.pathname) ? 'auth' : location.pathname;

  return (
    <div key={key} className="page-in">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/posts" element={<Posts />} />
        <Route path="/posts/:id" element={<PostDetails />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/terms" element={<Legal />} />
        <Route path="/privacy" element={<Legal />} />
        <Route path="/create-post" element={<P><CreatePost /></P>} />
        <Route path="/my-posts" element={<P><MyPosts /></P>} />
        <Route path="/requests" element={<P><Requests /></P>} />
        <Route path="/profile" element={<P><Profile /></P>} />
        <Route path="/admin/reports" element={<AdminRoute><AdminReports /></AdminRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

const toastBase = {
  borderRadius: '16px', padding: '12px 16px', fontFamily: 'Tajawal', fontWeight: 700,
  color: '#141a24', background: '#fff', boxShadow: '0 18px 44px -14px rgba(20,26,36,.28)',
  maxWidth: '92vw'
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NotificationProvider>
          {/* animation-fill backwards: بعد انتهاء الحركة بيروح الـ transform، فما بيأثر على العناصر الثابتة (fixed) جوا الصفحات */}
          <style>{`
            @keyframes pageIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
            .page-in { animation: pageIn .45s cubic-bezier(.22,.8,.3,1) backwards; }
          `}</style>

          <ScrollToTop />
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1 pb-24 md:pb-0">
              <AnimatedRoutes />
            </main>
            <Footer />
            <BottomNav />
          </div>
          <Toaster
            position="top-center"
            containerStyle={{ top: 76 }}
            toastOptions={{
              duration: 3800,
              style: toastBase,
              success: { style: { ...toastBase, borderInlineStart: '5px solid #137e5c' }, iconTheme: { primary: '#137e5c', secondary: '#fff' } },
              error: { duration: 5000, style: { ...toastBase, borderInlineStart: '5px solid #dc2626' }, iconTheme: { primary: '#dc2626', secondary: '#fff' } }
            }}
          />
        </NotificationProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}