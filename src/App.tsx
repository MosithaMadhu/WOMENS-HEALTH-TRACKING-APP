import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CycleProvider } from './contexts/CycleContext';
import { ProfileProvider } from './contexts/ProfileContext';
import { CompletionProvider } from './contexts/CompletionContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import WorkoutPage from './pages/WorkoutPage';
import FoodPage from './pages/FoodPage';
import MeditationPage from './pages/MeditationPage';
import SelfCarePage from './pages/SelfCarePage';
import TasksPage from './pages/TasksPage';
import ProfilePage from './pages/ProfilePage';

// ─── Root redirect ─────────────────────────────────────────────────────────

/**
 * Redirects `/` to `/dashboard` if authenticated, else `/login`.
 * Requirements: 1.4, 1.7, 2.5
 */
function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-10 h-10 rounded-full border-4 border-lavender border-t-purple-400 animate-spin" />
      </div>
    );
  }

  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

// ─── App ───────────────────────────────────────────────────────────────────

/**
 * Root application component.
 * Provider nesting: AuthProvider → CycleProvider → ProfileProvider → CompletionProvider → BrowserRouter
 * Requirements: 1.4, 1.7, 2.5
 */
function App() {
  return (
    <AuthProvider>
      <CycleProvider>
        <ProfileProvider>
          <CompletionProvider>
            <BrowserRouter>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<RootRedirect />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected routes */}
                <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/workout" element={<ProtectedRoute><WorkoutPage /></ProtectedRoute>} />
                <Route path="/food" element={<ProtectedRoute><FoodPage /></ProtectedRoute>} />
                <Route path="/meditation" element={<ProtectedRoute><MeditationPage /></ProtectedRoute>} />
                <Route path="/selfcare" element={<ProtectedRoute><SelfCarePage /></ProtectedRoute>} />
                <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </CompletionProvider>
        </ProfileProvider>
      </CycleProvider>
    </AuthProvider>
  );
}

export default App;
