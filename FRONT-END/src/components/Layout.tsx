// src/components/Layout.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Facebook, Youtube, MessageCircle } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { logout } from '../store/authSlice';
import { useCart } from '../contexts/CartContext';
import { customerService } from '../api/customerService';
import { productService } from '../api/productService';
import { Product } from '../types/product';
import ChatbotWidget from './chatbot/ChatbotWidget';

const Layout: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark';
  });
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [fullName, setFullName] = useState<string>('');

  // Search autocomplete states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { totalItems } = useCart();

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Load customer data to get fullName
  useEffect(() => {
    const loadCustomerData = async () => {
      if (user?.userId) {
        try {
          const response = await customerService.getCustomerByUserId(user.userId);
          if (response.success && response.data) {
            setFullName(response.data.fullname || '');
          }
        } catch (error) {
          console.error('Error loading customer data:', error);
        }
      }
    };
    loadCustomerData();
  }, [user]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);
  const toggleUserMenu = () => setIsUserMenuOpen(!isUserMenuOpen);

  const handleLogout = async () => {
    await dispatch(logout());
    setIsUserMenuOpen(false);
    navigate('/login');
  };

  // Debounced search effect
  useEffect(() => {
    const delaySearch = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true);
        try {
          const response = await productService.getAllProducts(1, 8, searchQuery.trim());
          if (response.success) {
            setSearchResults(response.data);
            setShowSearchDropdown(true);
          }
        } catch (error) {
          console.error('Error searching products:', error);
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowSearchDropdown(false);
      }
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchQuery]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search handlers
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchFocus = () => {
    if (searchResults.length > 0) {
      setShowSearchDropdown(true);
    }
  };

  const handleProductClick = (productId: number) => {
    setShowSearchDropdown(false);
    setSearchQuery('');
    navigate(`/product/${productId}`);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-[#f6f8f7] dark:bg-[#102218] font-sans">
        <header className="border-b border-[#13ec6d]/20 bg-[#f6f8f7] dark:bg-[#102218]">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-8">
                <Link to="/home" className="flex items-center gap-4">
                  <img src="/logoCty.jpg" alt="Logo" className="w-16 h-16 object-contain" />
                  <h2 className="text-[#0d1b13] dark:text-white text-lg font-bold">Công ty TNHH LTV</h2>
                </Link>

                <nav className="hidden lg:flex items-center gap-9">
                  <Link to="/home" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Trang chủ</Link>
                  <Link to="/product" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Sản phẩm</Link>
                  <Link to="/news" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Tin tức</Link>
                  <Link to="/about" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Giới thiệu</Link>
                  <Link to="/contact" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Liên hệ</Link>
                </nav>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-stretch rounded-lg h-10 bg-[#13ec6d]/20 dark:bg-[#13ec6d]/10 relative" ref={searchRef}>
                  <div className="flex items-center justify-center pl-4 text-[#13ec6d]/70 dark:text-[#13ec6d]/90">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Tìm kiếm sản phẩm..."
                    className="bg-transparent border-none outline-none px-4 text-[#0d1b13] dark:text-white placeholder:text-[#13ec6d]/70 dark:placeholder:text-[#13ec6d]/90 text-sm w-64"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={handleSearchFocus}
                  />
                  {isSearching && (
                    <div className="flex items-center pr-4">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#13ec6d] border-t-transparent"></div>
                    </div>
                  )}

                  {/* Search Dropdown */}
                  {showSearchDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#102218] rounded-lg shadow-xl border border-[#13ec6d]/20 max-h-96 overflow-y-auto z-50">
                      {searchResults.length > 0 ? (
                        <div className="py-2">
                          {searchResults.map((product) => (
                            <div
                              key={product.productid}
                              onClick={() => handleProductClick(product.productid)}
                              className="flex items-center gap-3 px-4 py-3 hover:bg-[#13ec6d]/10 cursor-pointer transition-colors border-b border-[#13ec6d]/10 last:border-b-0"
                            >
                              <div className="w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                                {product.imgproduct ? (
                                  <img
                                    src={`http://localhost:5000${product.imgproduct}`}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.src = '/placeholder-product.png';
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-medium text-[#0d1b13] dark:text-white truncate">
                                  {product.name}
                                </h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-sm font-semibold text-[#13ec6d]">
                                    {formatPrice(product.price)}
                                  </span>
                                  {product.categoryname && (
                                    <>
                                      <span className="text-gray-400">•</span>
                                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                        {product.categoryname}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                          <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-sm">Không tìm thấy sản phẩm</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {isAuthenticated && user ? (
                  <div className="relative">
                    <button onClick={toggleUserMenu} className="flex items-center gap-2 p-1 hover:bg-[#13ec6d]/10 rounded-full transition-colors">
                      {user.avata ? (
                        <img src={`http://localhost:5000${user.avata}`} alt={user.username} className="w-8 h-8 rounded-full object-cover border-2 border-[#13ec6d]" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#13ec6d] flex items-center justify-center text-[#0d1b13] font-bold">
                          {(fullName || user.username).charAt(0).toUpperCase()}
                        </div>
                      )}
                      <svg className="w-4 h-4 text-[#0d1b13] dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {isUserMenuOpen && (
                      <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#102218] rounded-lg shadow-lg border border-[#13ec6d]/20 py-2 z-50">
                        <div className="px-4 py-2 border-b border-[#13ec6d]/20">
                          <p className="text-sm font-semibold text-[#0d1b13] dark:text-white">{fullName || user.username}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                        </div>
                        <Link to="/profile" className="block px-4 py-2 text-sm text-[#0d1b13] dark:text-white hover:bg-[#13ec6d]/10 transition-colors" onClick={() => setIsUserMenuOpen(false)}>
                          Thông tin cá nhân
                        </Link>
                        <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-[#13ec6d]/10 transition-colors">
                          Đăng xuất
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to="/login" className="px-4 py-2 bg-[#13ec6d] text-[#0d1b13] rounded-lg font-medium hover:bg-[#13ec6d]/80 transition-colors">
                    Đăng nhập
                  </Link>
                )}

                <Link to="/cart" className="p-2 text-[#0d1b13] dark:text-white hover:bg-[#13ec6d]/10 rounded-full transition-colors relative">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#13ec6d] text-[#0d1b13] text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{totalItems}</span>
                  )}
                </Link>

                <button onClick={toggleDarkMode} className="p-2 text-[#0d1b13] dark:text-white hover:bg-[#13ec6d]/10 rounded-full transition-colors" title={isDarkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}>
                  {isDarkMode ? (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                    </svg>
                  )}
                </button>

                <button onClick={toggleMenu} className="lg:hidden p-2 text-[#0d1b13] dark:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isMenuOpen ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                  </svg>
                </button>
              </div>
            </div>

            {isMenuOpen && (
              <nav className="lg:hidden py-4 border-t border-[#13ec6d]/20">
                <div className="flex flex-col gap-4">
                  <Link to="/home" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Trang chủ</Link>
                  <Link to="/product" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Sản phẩm</Link>
                  <Link to="/news" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Tin tức</Link>
                  <Link to="/about" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Giới thiệu</Link>
                  <Link to="/contact" className="text-[#0d1b13] dark:text-gray-300 text-sm font-medium hover:text-[#13ec6d] transition-colors">Liên hệ</Link>
                </div>
              </nav>
            )}
          </div>
        </header>

        <main>
          <Outlet />
        </main>

        <footer className="bg-[#f6f8f7] dark:bg-[#102218] text-[#0d1b13] dark:text-gray-300 mt-16 border-t border-[#13ec6d]/20 pt-10 pb-8">
          <div className="max-w-[1280px] mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center gap-4 mb-4">
                  <img src="/logoCty.jpg" alt="Logo" className="w-10 h-10 object-contain" />
                  <h2 className="text-[#0d1b13] dark:text-white text-lg font-bold">Thủy Sản ABC</h2>
                </div>
                <p className="text-sm mb-4">Giải pháp dinh dưỡng hàng đầu cho ngành thủy sản.</p>
                <div className="flex gap-3">
                  <a href="#" className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-[#13ec6d] hover:text-white transition-all" title="Facebook">
                    <Facebook size={20} />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-[#13ec6d] hover:text-white transition-all" title="Zalo">
                    <MessageCircle size={20} />
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-[#13ec6d] hover:text-white transition-all" title="Youtube">
                    <Youtube size={20} />
                  </a>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[#0d1b13] dark:text-white mb-4">Liên kết nhanh</h3>
                <div className="flex flex-col gap-3">
                  <Link to="/product" className="text-sm hover:text-[#13ec6d] transition-colors">Sản phẩm</Link>
                  <Link to="/news" className="text-sm hover:text-[#13ec6d] transition-colors">Tin tức</Link>
                  <Link to="/about" className="text-sm hover:text-[#13ec6d] transition-colors">Giới thiệu</Link>
                  <a href="#" className="text-sm hover:text-[#13ec6d] transition-colors">Chính sách & Điều khoản</a>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-[#0d1b13] dark:text-white mb-4">Liên hệ</h3>
                <div className="flex flex-col gap-3 text-sm">
                  <p>Địa chỉ: 123 Đường ABC, Phường X, Quận Y, TP.HCM</p>
                  <p>Email: contact@thuysanabc.com</p>
                  <p>Điện thoại: (028) 3812 3456</p>
                </div>
              </div>
            </div>

            <div className="text-center text-sm text-gray-500 dark:text-gray-400 border-t border-[#13ec6d]/20 mt-8 pt-6">
              © 2024 Thủy Sản ABC. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
      {/* Thêm chatbot vào đây */}
      <ChatbotWidget />
    </div>
  );
};

export default Layout;