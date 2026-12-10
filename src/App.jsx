import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import ProtectedRoute from './components/ProtectedRoute';
import ReduxInspector from './components/ReduxInspector';
import StudentFooter from './components/StudentFooter';
import StorePage from './pages/StorePage';
import LoginPage from './pages/LoginPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar onOpenCart={() => setCartOpen(true)} />
        <main className="main-content">
          <ReduxInspector />
          <Routes>
            <Route path="/" element={<StorePage onOpenCart={() => setCartOpen(true)} />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
        <StudentFooter />
      </div>
    </BrowserRouter>
  );
}
