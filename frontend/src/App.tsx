import Seo from './seo/Seo';
import { useState, useEffect } from 'react';
import ScrollToTop from './components/ScrollToTop';
import Disclaimer from './pages/DisclaimerPage';
import LegalSolutionsPage from './pages/LegalSolutionsPage';
import LegalQueryPage from './pages/LegalQueryPage';
import StartupCompliance from './pages/StartupCompliance';
import Aboutus from './pages/Aboutus';
import Civil_issues from './pages/Civil_issues';
import Disputeresolution from './pages/Disputeresolution';
import Govinitiatives from './pages/Govinitiatives';
import Miscellaneous from './pages/Miscellaneous';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProfilePage from './pages/ProfilePage';
// import UserDashboard from './pages/UserDashboard';
import UserQuery from './pages/UserQuery';
import GoogleCallback from './pages/GoogleCallback';
import ProtectedRoute from './routes/ProtectedRoute'; // ✅ ADD
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

function App() {
  const [accepted, setAccepted] = useState(false);
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    const isAccepted = localStorage.getItem('disclaimerAccepted');
    if (isAccepted === 'true') setAccepted(true);
  }, []);

  const handleAccept = () => {
    setAccepted(true);
    localStorage.setItem('disclaimerAccepted', 'true');
  };

  return (
    <Router>
      <Seo />
      <ScrollToTop />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LegalSolutionsPage />} />
        {/* <Route path="/ask-query" element={<LegalQueryPage />} />
        
        <Route path="/about" element={<Aboutus />} />
        <Route path="/civil" element={<Civil_issues />} />
        <Route path="/dispute" element={<Disputeresolution />} />
        <Route path="/initiatives" element={<Govinitiatives />} />
        <Route path="/miscellaneous" element={<Miscellaneous />} /> */}
        <Route path="/disclaimer" element={<Disclaimer isModal={false} />} />
        {/* <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} /> */}
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
          }
        />

        <Route
          path="/signup"
          element={
            isAuthenticated ? <Navigate to="/" replace /> : <SignupPage />
          }
        />
        <Route path="/auth/google/success/*" element={<GoogleCallback />} />

        {/* 🔐 Protected routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* <Route
          path="/UserDashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        /> */}

        <Route
          path="/UserQuery"
          element={
            <ProtectedRoute>
              <UserQuery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/startup-compliance"
          element={
            <ProtectedRoute>
              <StartupCompliance />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ask-query"
          element={
            <ProtectedRoute>
              <LegalQueryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/about"
          element={
            <ProtectedRoute>
              <Aboutus />
            </ProtectedRoute>
          }
        />

        <Route
          path="/civil-and-personal-issues"
          element={
            <ProtectedRoute>
              <Civil_issues />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dispute-resolution"
          element={
            <ProtectedRoute>
              <Disputeresolution />
            </ProtectedRoute>
          }
        />

        <Route
          path="/legal-initiatives"
          element={
            <ProtectedRoute>
              <Govinitiatives />
            </ProtectedRoute>
          }
        />

        <Route
          path="/miscellaneous-concerns"
          element={
            <ProtectedRoute>
              <Miscellaneous />
            </ProtectedRoute>
          }
        />

      </Routes>


      {!accepted && <Disclaimer isModal={true} onAccept={handleAccept} />}
    </Router>
  );
}

export default App;
