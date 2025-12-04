import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Lock, FileText, LogOut, Upload, Trash2, Plus, Package, Eye, Loader2, Camera, Edit2, Check, X } from 'lucide-react';
import { RootState } from '../../store/store';
import { logout, updateUserAvata } from '../../store/authSlice';
import { customerService } from '../../api/customerService';
import { userService } from '../../api/userService';
import { orderService } from '../../api/orderService';
import imageService from '../../api/imageService';
import { Customer } from '../../types/customer';
import { Order } from '../../types/order';

type Page = 'profile' | 'changePassword' | 'addresses' | 'orderHistory';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('profile');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
  };

  const handleLogout = () => {
    dispatch(logout() as any);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="md:col-span-3">
            <nav className="flex flex-col gap-2 sticky top-28">
              <button
                onClick={() => navigateTo('profile')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${currentPage === 'profile'
                  ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                  : 'hover:bg-green-500/10'
                  }`}
              >
                <User className="w-5 h-5" />
                <p className="text-sm font-semibold">Thông tin tài khoản</p>
              </button>

              <button
                onClick={() => navigateTo('addresses')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${currentPage === 'addresses'
                  ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                  : 'hover:bg-green-500/10'
                  }`}
              >
                <MapPin className="w-5 h-5" />
                <p className="text-sm font-medium">Địa chỉ giao hàng</p>
              </button>

              <button
                onClick={() => navigateTo('changePassword')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${currentPage === 'changePassword'
                  ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                  : 'hover:bg-green-500/10'
                  }`}
              >
                <Lock className="w-5 h-5" />
                <p className="text-sm font-medium">Đổi mật khẩu</p>
              </button>

              <button
                onClick={() => navigateTo('orderHistory')}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${currentPage === 'orderHistory'
                  ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                  : 'hover:bg-green-500/10'
                  }`}
              >
                <FileText className="w-5 h-5" />
                <p className="text-sm font-medium">Lịch sử đơn hàng</p>
              </button>

              <div className="border-t my-2 border-gray-200 dark:border-gray-700"></div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-red-500/10 text-red-500 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <p className="text-sm font-medium">Đăng xuất</p>
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="md:col-span-9">
            {currentPage === 'profile' && <ProfilePage />}
            {currentPage === 'changePassword' && <ChangePasswordPage />}
            {currentPage === 'addresses' && <AddressesPage />}
            {currentPage === 'orderHistory' && <OrderHistoryPage />}
          </div>
        </div>
      </main>
    </div>
  );
};

const ProfilePage: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const [customerData, setCustomerData] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadCustomerData();
  }, [user]);

  const loadCustomerData = async () => {
    if (!user?.userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await customerService.getCustomerByUserId(user.userId);
      if (response.success && response.data) {
        setCustomerData(response.data);
        setFullName(response.data.fullname || '');
        setPhone(response.data.phone || '');
        setEmail(response.data.email || '');
      }
    } catch (error: any) {
      console.error('Error loading customer data:', error);
      setMessage({ type: 'error', text: 'Không thể tải thông tin khách hàng' });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!customerData?.customerid) {
      setMessage({ type: 'error', text: 'Không tìm thấy thông tin khách hàng' });
      return;
    }

    try {
      setSaving(true);
      setMessage({ type: '', text: '' });

      const response = await customerService.updateCustomer(customerData.customerid, {
        fullName
      });

      if (response.success) {
        setMessage({ type: 'success', text: 'Cập nhật thông tin thành công!' });
        loadCustomerData();
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Cập nhật thất bại' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmail = async () => {
    if (!customerData?.customerid) return;

    try {
      setSaving(true);
      setMessage({ type: '', text: '' });

      // Email is stored in customer table, not user table
      // We'll just show a message that email cannot be changed
      setMessage({ type: 'error', text: 'Email không thể thay đổi. Vui lòng liên hệ admin.' });
      setIsEditingEmail(false);
      setEmail(customerData.email || '');
    } catch (error: any) {
      console.error('Error updating email:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Cập nhật email thất bại' });
    } finally {
      setSaving(false);
    }
  };

  const handleSavePhone = async () => {
    if (!customerData?.customerid) return;

    try {
      setSaving(true);
      setMessage({ type: '', text: '' });

      // Phone is stored in customer table, not user table
      // We'll just show a message that phone cannot be changed
      setMessage({ type: 'error', text: 'Số điện thoại không thể thay đổi. Vui lòng liên hệ admin.' });
      setIsEditingPhone(false);
      setPhone(customerData.phone || '');
    } catch (error: any) {
      console.error('Error updating phone:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Cập nhật số điện thoại thất bại' });
    } finally {
      setSaving(false);
    }
  };

  const handleAvataUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.userId) return;

    // Validate file size (800KB)
    if (file.size > 800 * 1024) {
      setMessage({ type: 'error', text: 'Kích thước ảnh không được vượt quá 800KB' });
      return;
    }

    // Validate file type
    if (!file.type.match(/^image\/(jpeg|jpg|png|gif)$/)) {
      setMessage({ type: 'error', text: 'Chỉ chấp nhận file JPG, PNG hoặc GIF' });
      return;
    }

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      // Upload image
      const uploadedImage = await imageService.uploadImage(file);
      if (uploadedImage?.imageurl) {
        // Update user avata
        await userService.updateUser(user.userId, {
          avata: uploadedImage.imageurl
        });

        // Update Redux store
        dispatch(updateUserAvata(uploadedImage.imageurl));

        setMessage({ type: 'success', text: 'Cập nhật ảnh đại diện thành công!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error: any) {
      console.error('Error uploading avata:', error);
      setMessage({ type: 'error', text: 'Upload ảnh thất bại' });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAvata = async () => {
    if (!user?.userId) return;

    try {
      setUploading(true);
      await userService.updateUser(user.userId, { avata: '' });

      // Update Redux store
      dispatch(updateUserAvata(''));

      setMessage({ type: 'success', text: 'Đã xóa ảnh đại diện' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Xóa ảnh thất bại' });
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-500" />
      </div>
    );
  }

  const avataUrl = user?.avata ? `http://localhost:5000${user.avata}` : null;

  return (
    <div className="space-y-8">
      {/* Message */}
      {message.text && (
        <div className={`p-4 rounded-lg border ${message.type === 'success'
          ? 'bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-300'
          : 'bg-red-100 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-300'
          }`}>
          {message.type === 'success' ? '✅' : '❌'} {message.text}
        </div>
      )}

      {/* Avata Section */}
      <section className="p-6 lg:p-8 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-bold pb-6">Ảnh đại diện</h2>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="relative group">
              {avataUrl ? (
                <img
                  src={avataUrl}
                  alt="Avata"
                  className="w-32 h-32 rounded-full object-cover border-4 border-green-500/20"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white text-4xl font-bold">
                  {fullName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              {/* Camera Icon Overlay */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 w-32 h-32 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                ) : (
                  <Camera className="w-8 h-8 text-white" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif"
                onChange={handleAvataUpload}
                className="hidden"
              />
            </div>
            <div className="flex flex-col">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {fullName || user?.username || 'Người dùng'}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{email || user?.email}</p>
            </div>
          </div>
          {avataUrl && (
            <div className="flex flex-col gap-3 sm:ml-auto">
              <button
                onClick={handleDeleteAvata}
                disabled={uploading}
                className="flex items-center justify-center rounded-lg h-10 border border-gray-300 dark:border-gray-600 gap-2 text-sm font-bold px-5 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>Xóa ảnh</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Account Info */}
      <section className="p-6 lg:p-8 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-bold pb-6">Thông tin tài khoản</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex flex-col">
            <label className="text-sm font-medium pb-2">Họ và tên</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 text-base focus:border-green-500 focus:ring-green-500/50"
              placeholder="Nhập họ và tên"
            />
          </div>

          {/* Phone Field with Edit Icon */}
          <div className="flex flex-col">
            <label className="text-sm font-medium pb-2">Số điện thoại</label>
            <div className="relative">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 pr-12 text-base focus:border-green-500 focus:ring-green-500/50"
                placeholder="Nhập số điện thoại"
                disabled={!isEditingPhone}
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {isEditingPhone ? (
                  <>
                    <button
                      onClick={handleSavePhone}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors disabled:opacity-50"
                      title="Lưu"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingPhone(false);
                        setPhone(customerData?.phone || '');
                      }}
                      className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      title="Hủy"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditingPhone(true)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Chỉnh sửa"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Email Field with Edit Icon */}
          <div className="sm:col-span-2">
            <label className="text-sm font-medium pb-2">Email</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 pr-12 text-base focus:border-green-500 focus:ring-green-500/50"
                placeholder="Nhập email"
                disabled={!isEditingEmail}
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {isEditingEmail ? (
                  <>
                    <button
                      onClick={handleSaveEmail}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors disabled:opacity-50"
                      title="Lưu"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingEmail(false);
                        setEmail(customerData?.email || '');
                      }}
                      className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      title="Hủy"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setIsEditingEmail(true)}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Chỉnh sửa"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="pt-8 text-right">
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="rounded-lg h-11 bg-green-500 text-white text-sm font-bold px-6 hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center gap-2 ml-auto"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </section>
    </div>
  );
};

const ChangePasswordPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setShowSuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (newPassword.length < 8) {
      setError('Mật khẩu mới phải có ít nhất 8 ký tự');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới không khớp!');
      return;
    }

    if (!user?.userId) {
      setError('Không tìm thấy thông tin người dùng');
      return;
    }

    try {
      setLoading(true);
      await userService.changePassword(user.userId, {
        oldPassword: currentPassword,
        newPassword
      });

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }, 3000);
    } catch (error: any) {
      console.error('Error changing password:', error);
      setError(error.response?.data?.message || 'Đổi mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="p-6 lg:p-8 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <h2 className="text-xl font-bold pb-6">Quản lý mật khẩu</h2>

      {showSuccess && (
        <div className="mb-6 p-4 rounded-lg bg-green-100 dark:bg-green-900/30 border border-green-500 text-green-700 dark:text-green-300 animate-pulse">
          ✅ Mật khẩu đã được cập nhật thành công!
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-100 dark:bg-red-900/30 border border-red-500 text-red-700 dark:text-red-300">
          ❌ {error}
        </div>
      )}

      <div className="max-w-md space-y-6">
        <div className="flex flex-col">
          <label className="text-sm font-medium pb-2">Mật khẩu hiện tại</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 text-base focus:border-green-500 focus:ring-green-500/50"
            placeholder="Nhập mật khẩu hiện tại"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium pb-2">Mật khẩu mới</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 text-base focus:border-green-500 focus:ring-green-500/50"
            placeholder="Nhập mật khẩu mới"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Tối thiểu 8 ký tự</p>
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium pb-2">Xác nhận mật khẩu mới</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 text-base focus:border-green-500 focus:ring-green-500/50"
            placeholder="Nhập lại mật khẩu mới"
          />
        </div>

        <div className="pt-2">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-lg h-11 bg-green-500 text-white text-sm font-bold px-6 hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
          </button>
        </div>
      </div>

      <div className="mt-8 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <h3 className="font-semibold mb-2 text-blue-900 dark:text-blue-300">💡 Lưu ý bảo mật:</h3>
        <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
          <li>• Sử dụng mật khẩu mạnh với ít nhất 8 ký tự</li>
          <li>• Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt</li>
          <li>• Không sử dụng mật khẩu giống với các tài khoản khác</li>
          <li>• Thay đổi mật khẩu định kỳ để bảo vệ tài khoản</li>
        </ul>
      </div>
    </section>
  );
};

const AddressesPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [customerData, setCustomerData] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    loadCustomerData();
  }, [user]);

  const loadCustomerData = async () => {
    if (!user?.userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await customerService.getCustomerByUserId(user.userId);
      if (response.success && response.data) {
        setCustomerData(response.data);
        setAddress(response.data.address || '');
        setCity(response.data.city || '');
      }
    } catch (error) {
      console.error('Error loading customer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAddress = async () => {
    if (!customerData?.customerid) return;

    try {
      setSaving(true);
      setMessage({ type: '', text: '' });

      const response = await customerService.updateCustomer(customerData.customerid, {
        address,
        city
      });

      if (response.success) {
        setMessage({ type: 'success', text: 'Cập nhật địa chỉ thành công!' });
        setEditing(false);
        loadCustomerData();
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: 'Cập nhật địa chỉ thất bại' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-500" />
      </div>
    );
  }

  return (
    <section className="p-6 lg:p-8 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-center pb-6 flex-wrap gap-4">
        <h2 className="text-xl font-bold">Địa chỉ giao hàng</h2>
      </div>

      {message.text && (
        <div className={`mb-6 p-4 rounded-lg border ${message.type === 'success'
          ? 'bg-green-100 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-300'
          : 'bg-red-100 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-300'
          }`}>
          {message.type === 'success' ? '✅' : '❌'} {message.text}
        </div>
      )}

      {editing ? (
        <div className="space-y-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium pb-2">Địa chỉ</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 text-base focus:border-green-500 focus:ring-green-500/50"
              placeholder="Nhập địa chỉ"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-sm font-medium pb-2">Thành phố</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 h-12 px-4 text-base focus:border-green-500 focus:ring-green-500/50"
              placeholder="Nhập thành phố"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleSaveAddress}
              disabled={saving}
              className="rounded-lg h-11 bg-green-500 text-white text-sm font-bold px-6 hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setAddress(customerData?.address || '');
                setCity(customerData?.city || '');
              }}
              className="rounded-lg h-11 border border-gray-300 dark:border-gray-600 text-sm font-bold px-6 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Hủy
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {customerData?.address || customerData?.city ? (
            <div className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500/50 transition-colors">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-bold">{customerData.fullname}</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-500/20 text-green-600 dark:text-green-400">
                  Mặc định
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">SĐT: {customerData.phone}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {customerData.address}{customerData.city ? `, ${customerData.city}` : ''}
              </p>
              <div className="mt-3 flex gap-3">
                <button
                  onClick={() => setEditing(true)}
                  className="text-sm text-green-600 dark:text-green-400 hover:underline"
                >
                  Chỉnh sửa
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <MapPin className="w-12 h-12 mx-auto mb-3" />
              <p className="mb-4">Chưa có địa chỉ giao hàng</p>
              <button
                onClick={() => setEditing(true)}
                className="rounded-lg h-11 bg-green-500 text-white text-sm font-bold px-6 hover:bg-green-600 transition-colors"
              >
                Thêm địa chỉ
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

const OrderHistoryPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    if (!user?.userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // First get customer ID
      const customerResponse = await customerService.getCustomerByUserId(user.userId);
      if (customerResponse.success && customerResponse.data) {
        const custId = customerResponse.data.customerid;

        // Then get orders
        const ordersResponse = await orderService.getOrdersByCustomer(custId);
        if (ordersResponse.success && ordersResponse.data) {
          setOrders(ordersResponse.data);
        }
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400';
      case 'processing':
        return 'bg-blue-500/20 text-blue-600 dark:text-blue-400';
      case 'completed':
        return 'bg-green-500/20 text-green-600 dark:text-green-400';
      case 'cancelled':
        return 'bg-red-500/20 text-red-600 dark:text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-600 dark:text-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'Chờ xử lý';
      case 'processing': return 'Đang xử lý';
      case 'completed': return 'Hoàn thành';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-500" />
      </div>
    );
  }

  return (
    <section className="p-6 lg:p-8 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <h2 className="text-xl font-bold pb-6">Lịch sử đơn hàng</h2>

      {orders.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <Package className="w-16 h-16 mx-auto mb-4" />
          <p className="text-lg font-medium mb-2">Chưa có đơn hàng nào</p>
          <p className="text-sm">Bắt đầu mua sắm ngay để xem lịch sử đơn hàng tại đây!</p>
          <button
            onClick={() => navigate('/product')}
            className="mt-6 rounded-lg h-11 bg-green-500 text-white text-sm font-bold px-6 hover:bg-green-600 transition-colors"
          >
            Khám phá sản phẩm
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.orderid}
              className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500/50 transition-colors"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-lg">Đơn hàng #{order.orderid}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(order.orderdate).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getStatusColor(order.status)}`}>
                  {getStatusText(order.status)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Tổng tiền: <span className="font-bold text-green-600 dark:text-green-400">
                      {order.totalamount?.toLocaleString('vi-VN')}đ
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/order/${order.orderid}`)}
                  className="text-sm text-green-600 dark:text-green-400 hover:underline flex items-center gap-1"
                >
                  <Eye className="w-4 h-4" />
                  Xem chi tiết
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default App;
