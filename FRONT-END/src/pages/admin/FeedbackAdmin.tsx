// src/pages/admin/FeedbackAdmin.tsx

import React, { useEffect, useState } from 'react';
import { Star, Trash2, Search, Filter, MoreVertical, Calendar, User, Package } from 'lucide-react';
import { feedbackService } from '../../api/feedbackService';
import { Feedback } from '../../types/feedback';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);
const API_URL = 'http://localhost:5000';


const getAvatarUrl = (avata: string | null | undefined) => {
  if (!avata) return null;

  console.log('🖼️ Avatar from DB:', avata);

  // If avata already starts with http, return as is (external URL)
  if (avata.startsWith('http')) {
    console.log('✅ Using external URL');
    return avata;
  }

  // Handle paths that start with /uploads or uploads
  if (avata.startsWith('/uploads') || avata.startsWith('uploads')) {
    const cleanPath = avata.startsWith('/') ? avata : `/${avata}`;
    const fullUrl = `${API_URL}${cleanPath}`;
    console.log('✅ Using uploads folder:', fullUrl);
    return fullUrl;
  }

  // Default: prepend API URL
  const fullUrl = `${API_URL}${avata.startsWith('/') ? '' : '/'}${avata}`;
  console.log('✅ Using default path:', fullUrl);
  return fullUrl;
};

const FeedbackAdmin: React.FC = () => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('all');

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await feedbackService.getAllFeedbacks();
      if (response.success && Array.isArray(response.data)) {
        setFeedbacks(response.data);
      } else {
        const errorMsg = 'Dữ liệu không hợp lệ';
        setError(errorMsg);
        MySwal.fire({
          icon: 'error',
          title: 'Lỗi!',
          text: errorMsg,
          confirmButtonColor: '#ef4444',
          heightAuto: false,
          customClass: {
            popup: 'animate__animated animate__shakeX'
          }
        });
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Lỗi khi tải dữ liệu';
      setError(errorMsg);
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi tải dữ liệu!',
        text: errorMsg,
        confirmButtonColor: '#ef4444',
        heightAuto: false,
        customClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await MySwal.fire({
      title: 'Xác nhận xóa',
      html: 'Bạn có chắc muốn xóa phản hồi này?<br><small style="color: #dc2626;">Hành động này không thể hoàn tác!</small>',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: false,
      heightAuto: false,
      customClass: {
        popup: 'animate__animated animate__fadeInDown'
      }
    });

    if (!result.isConfirmed) return;

    try {
      MySwal.fire({
        title: 'Đang xóa...',
        text: 'Vui lòng đợi',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        heightAuto: false,
        didOpen: () => {
          MySwal.showLoading();
        }
      });

      await feedbackService.deleteFeedback(id);

      await MySwal.fire({
        icon: 'success',
        title: 'Đã xóa!',
        text: 'Xóa phản hồi thành công',
        confirmButtonColor: '#10b981',
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
        heightAuto: false,
        customClass: {
          popup: 'animate__animated animate__fadeInUp'
        }
      });

      loadFeedbacks();
    } catch (err: any) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: err.message || 'Lỗi khi xóa feedback',
        confirmButtonColor: '#ef4444',
        heightAuto: false,
        customClass: {
          popup: 'animate__animated animate__shakeX'
        }
      });
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, index) => (
          <Star
            key={index}
            size={16}
            className={index < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'N/A';
      }
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    } catch {
      return 'N/A';
    }
  };

  const filteredFeedbacks = feedbacks.filter(feedback => {
    const matchesSearch =
      (feedback.customer_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (feedback.product_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (feedback.comment?.toLowerCase() || '').includes(searchTerm.toLowerCase());

    const matchesRating = ratingFilter === 'all' || feedback.rating === parseInt(ratingFilter);

    return matchesSearch && matchesRating;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600 font-medium">Lỗi: {error}</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Danh sách phản hồi</h1>
        <p className="text-gray-600">Quản lý phản hồi từ khách hàng</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Tổng phản hồi</p>
              <p className="text-2xl font-bold text-gray-900">{feedbacks.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Star className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Đánh giá TB</p>
              <p className="text-2xl font-bold text-gray-900">
                {feedbacks.length > 0
                  ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
                  : '0.0'}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Star className="text-yellow-600 fill-yellow-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">5 Sao</p>
              <p className="text-2xl font-bold text-gray-900">
                {feedbacks.filter(f => f.rating === 5).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Star className="text-green-600 fill-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">1-2 Sao</p>
              <p className="text-2xl font-bold text-gray-900">
                {feedbacks.filter(f => f.rating <= 2).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Star className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm theo khách hàng, sản phẩm hoặc nội dung..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium appearance-none bg-white cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <option value="all">Tất cả đánh giá</option>
              <option value="5">⭐ 5 Sao</option>
              <option value="4">⭐ 4 Sao</option>
              <option value="3">⭐ 3 Sao</option>
              <option value="2">⭐ 2 Sao</option>
              <option value="1">⭐ 1 Sao</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 flex-1 overflow-hidden flex flex-col">
        <div className="overflow-x-auto flex-1">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Mã PH
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Khách hàng
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Sản phẩm
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Đánh giá
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Bình luận
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Ngày tạo
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredFeedbacks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center">
                      <Star size={48} className="text-gray-300 mb-4" />
                      <p className="text-lg font-medium mb-1">Không có feedback nào</p>
                      <p className="text-sm">
                        {searchTerm || ratingFilter !== 'all' ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm' : 'Chưa có đánh giá từ khách hàng'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredFeedbacks.map((feedback) => (
                  <tr key={feedback.feedbackid} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">#{feedback.feedbackid}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          {feedback.customer_avatar ? (
                            <img
                              src={getAvatarUrl(feedback.customer_avatar) || ''}
                              alt={feedback.customer_name || 'Customer'}
                              className="h-10 w-10 rounded-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center"
                            style={{ display: feedback.customer_avatar ? 'none' : 'flex' }}
                          >
                            <span className="text-blue-600 font-semibold text-sm">
                              {feedback.customer_name?.charAt(0).toUpperCase() || 'N'}
                            </span>
                          </div>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{feedback.customer_name || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          {feedback.product_image ? (
                            <img
                              src={getAvatarUrl(feedback.product_image) || ''}
                              alt={feedback.product_name || 'Product'}
                              className="h-10 w-10 rounded object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                (e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            className="h-10 w-10 rounded bg-gray-100 flex items-center justify-center"
                            style={{ display: feedback.product_image ? 'none' : 'flex' }}
                          >
                            <Package size={20} className="text-gray-400" />
                          </div>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{feedback.product_name || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {renderStars(feedback.rating)}
                        <span className="text-sm font-medium text-gray-700">({feedback.rating})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700 line-clamp-2 max-w-md">
                        {feedback.comment || 'Không có bình luận'}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar size={16} className="text-gray-400" />
                        {formatDate(feedback.createat)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleDelete(feedback.feedbackid)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 size={18} />
                        </button>
                        <button
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Thêm"
                        >
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredFeedbacks.length > 0 && (
          <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between bg-gray-50">
            <div className="text-sm text-gray-600">
              Hiển thị <span className="font-medium">{filteredFeedbacks.length}</span> / <span className="font-medium">{feedbacks.length}</span> feedback
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-white transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                Trước
              </button>
              <button className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                1
              </button>
              <button className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-white transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                Sau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackAdmin;