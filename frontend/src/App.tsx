import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, EventProvider, SwapProvider } from '@/contexts';
import { ProtectedRoute } from '@/components/auth';
import { ToastProvider } from '@/providers/ToastProvider';
import { ROUTES } from '@/utils/constants';

// Pages (lazy loaded for code splitting)
import { LoginPage } from '@/pages/Auth/Login';
import { SignupPage } from '@/pages/Auth/Signup';
import { DashboardPage } from '@/pages/Dashboard/Dashboard';
import { MyEventsPage } from '@/pages/Events/MyEvents';
import { CreateEventPage } from '@/pages/Events/CreateEvent';
import { MarketplacePage } from '@/pages/MarketPlace/MarketPlace.tsx';
import { RequestsPage } from '@/pages/Requests/Requests';
import { NotFoundPage } from '@/pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <EventProvider>
          <SwapProvider>
            <ToastProvider>
              <Routes>
                {/* Public Routes */}
                <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                <Route path={ROUTES.SIGNUP} element={<SignupPage />} />

                {/* Protected Routes */}
                <Route
                  path={ROUTES.DASHBOARD}
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.MY_EVENTS}
                  element={
                    <ProtectedRoute>
                      <MyEventsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.CREATE_EVENT}
                  element={
                    <ProtectedRoute>
                      <CreateEventPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.MARKETPLACE}
                  element={
                    <ProtectedRoute>
                      <MarketplacePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.REQUESTS}
                  element={
                    <ProtectedRoute>
                      <RequestsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Redirects */}
                <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.DASHBOARD} replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </ToastProvider>
          </SwapProvider>
        </EventProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;