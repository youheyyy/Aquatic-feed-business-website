import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { CartProvider } from './contexts/CartContext';
import { ChatbotProvider } from './contexts/ChatbotContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ChatbotWidget from './components/chatbot/ChatbotWidget';

// Auth pages
import Login from './pages/Login';

// User pages
import Home from './pages/user/Home';
import ProductList from './pages/user/Product';
import ProductDetail from './pages/user/ProductDetail';
import Cart from './pages/user/Cart';
import Checkout from './pages/user/Checkout';
import Success from './pages/user/Success';
import Profile from './pages/user/Profile';
import News from './pages/user/News';
import About from './pages/user/About';
import Contact from './pages/user/Contact';
import OrderDetail from './pages/user/OrderDetail';

// Admin layout and pages
import AdminDashboard from './pages/admin/AdminDashboard'; // This is the layout wrapper
import Dashboard from './pages/admin/Dashboard'; // This is the dashboard content page
import UserAdmin from './pages/admin/UserAdmin';
import ProductAdmin from './pages/admin/ProductAdmin';
import CategoryAdmin from './pages/admin/CategoryAdmin';
import OrderAdmin from './pages/admin/OrderAdmin';
import SupplierAdmin from './pages/admin/SupplierAdmin';
import EmployeeAdmin from './pages/admin/EmployeeAdmin';
import CustomerAdmin from './pages/admin/CustomerAdmin';
import FeedbackAdmin from './pages/admin/FeedbackAdmin';
import PaymentAdmin from './pages/admin/PaymentAdmin';

function App() {
  return (
    <Provider store={store}>
      <ChatbotProvider>
        <CartProvider>
          <Router>
            <Routes>
              {/* Auth routes */}
              <Route path="/login" element={<Login />} />

              {/* User routes with Layout */}
              <Route element={<Layout />}>
                <Route path="/home" element={<Home />} />
                <Route path="/product" element={<ProductList />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/success" element={<Success />} />
                <Route path="/news" element={<News />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />

                {/* Protected user routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/orders" element={<Profile />} />
                  <Route path="/order/:id" element={<OrderDetail />} />
                </Route>
              </Route>

              {/* Admin routes with AdminDashboard as layout - roleId 1 for admin */}
              <Route element={<ProtectedRoute allowedRoles={[1]} />}>
                <Route element={<AdminDashboard />}>
                  <Route path="/admin" element={<Dashboard />} />
                  <Route path="/admin/users" element={<UserAdmin />} />
                  <Route path="/admin/products" element={<ProductAdmin />} />
                  <Route path="/admin/categories" element={<CategoryAdmin />} />
                  <Route path="/admin/orders" element={<OrderAdmin />} />
                  <Route path="/admin/suppliers" element={<SupplierAdmin />} />
                  <Route path="/admin/employees" element={<EmployeeAdmin />} />
                  <Route path="/admin/customers" element={<CustomerAdmin />} />
                  <Route path="/admin/feedback" element={<FeedbackAdmin />} />
                  <Route path="/admin/payments" element={<PaymentAdmin />} />
                </Route>
              </Route>

              {/* Default route - redirect to home */}
              <Route path="/" element={<Navigate to="/home" replace />} />

            </Routes>
          </Router>
          {/* Chatbot Widget - hiển thị trên tất cả trang user */}
          <ChatbotWidget />
        </CartProvider>
      </ChatbotProvider>
    </Provider >
  );
}

export default App;
