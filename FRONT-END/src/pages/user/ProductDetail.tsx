import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { productService } from '../../api/productService';
import { ProductDetail as ProductDetailType, Product } from '../../types/product';
import { useCart } from '../../contexts/CartContext';
import { feedbackService } from '../../api/feedbackService';
import { Feedback, FeedbackStats } from '../../types/feedback';

const ProductDetail: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { addToCart, clearCart } = useCart();
    const [product, setProduct] = useState<ProductDetailType | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    const [mainImage, setMainImage] = useState<string>('');

    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [feedbackStats, setFeedbackStats] = useState<FeedbackStats>({ average_rating: 0, total_reviews: 0 });
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);

    useEffect(() => {
        // Reset mainImage when product ID changes to prevent stale image data
        setMainImage('');

        const fetchProductData = async () => {
            if (!id) {
                setError('ID sản phẩm không hợp lệ');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const productResponse = await productService.getProductById(parseInt(id));
                setProduct(productResponse.data);

                if (productResponse.data.images && productResponse.data.images.length > 0) {
                    const mainImg = productResponse.data.images.find(img => img.ismain);
                    setMainImage(getImageUrl(mainImg?.imageurl || productResponse.data.images[0].imageurl));
                } else if (productResponse.data.imageurl) {
                    setMainImage(getImageUrl(productResponse.data.imageurl));
                }

                if (productResponse.data.categoryid) {
                    const relatedResponse = await productService.getProductsByCategory(
                        productResponse.data.categoryid,
                        1,
                        4
                    );
                    const filtered = relatedResponse.data.filter(p => p.productid !== parseInt(id));
                    setRelatedProducts(filtered);
                }

                try {
                    const feedbackResponse = await feedbackService.getFeedbacksByProduct(parseInt(id));
                    if (feedbackResponse.success && feedbackResponse.data) {
                        const data = feedbackResponse.data as { feedbacks: Feedback[]; statistics: FeedbackStats };
                        setFeedbacks(data.feedbacks || []);
                        setFeedbackStats(data.statistics || { average_rating: 0, total_reviews: 0 });
                    }
                } catch (feedbackError) {
                    console.error('Error fetching feedbacks:', feedbackError);
                }

                setError(null);
            } catch (err: any) {
                console.error('Error fetching product:', err);
                setError('Không thể tải thông tin sản phẩm. Vui lòng thử lại sau.');
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
    }, [id]);

    const getImageUrl = (imageUrl?: string) => {
        if (!imageUrl) return 'https://via.placeholder.com/400x300?text=No+Image';
        if (imageUrl.startsWith('http')) return imageUrl;
        return `http://localhost:5000${imageUrl}`;
    };

    const handleQuantityChange = (type: 'increase' | 'decrease') => {
        if (type === 'increase') {
            setQuantity(prev => prev + 1);
        } else if (type === 'decrease' && quantity > 1) {
            setQuantity(prev => prev - 1);
        }
    };

    const handleAddToCart = async () => {
        if (!product) return;
        try {
            await addToCart({
                productid: product.productid,
                name: product.name,
                price: product.price,
                unit: product.unit,
                imageurl: mainImage || getImageUrl(product.imageurl)
            }, quantity);
            alert(`Đã thêm ${quantity} ${product.unit} ${product.name} vào giỏ hàng!`);
        } catch (error) {
            // Error is already handled in CartContext
            console.error('Error in handleAddToCart:', error);
        }
    };

    const handleBuyNow = async () => {
        if (!product) return;
        try {
            // Clear cart first to ensure only this product is in checkout
            await clearCart();

            // Add the current product
            await addToCart({
                productid: product.productid,
                name: product.name,
                price: product.price,
                unit: product.unit,
                imageurl: mainImage || getImageUrl(product.imageurl)
            }, quantity);

            // Navigate to checkout
            navigate('/checkout');
        } catch (error) {
            // Error is already handled in CartContext
            console.error('Error in handleBuyNow:', error);
        }
    };

    const handleSubmitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            alert('Vui lòng đăng nhập để đánh giá sản phẩm');
            navigate('/login');
            return;
        }
        const customerStr = localStorage.getItem('customer');
        if (!customerStr) {
            alert('Không tìm thấy thông tin khách hàng');
            return;
        }
        const customer = JSON.parse(customerStr);
        try {
            setSubmittingReview(true);
            await feedbackService.createFeedback({
                customerid: customer.customerId,
                productid: parseInt(id!),
                rating: newReview.rating,
                comment: newReview.comment
            });
            const feedbackResponse = await feedbackService.getFeedbacksByProduct(parseInt(id!));
            if (feedbackResponse.success && feedbackResponse.data) {
                const data = feedbackResponse.data as { feedbacks: Feedback[]; statistics: FeedbackStats };
                setFeedbacks(data.feedbacks || []);
                setFeedbackStats(data.statistics || { average_rating: 0, total_reviews: 0 });
            }
            setNewReview({ rating: 5, comment: '' });
        } catch (error: any) {
            console.error('Error submitting review:', error);
            alert(error.response?.data?.message || 'Lỗi khi gửi đánh giá');
        } finally {
            setSubmittingReview(false);
        }
    };

    const renderStars = (rating: number, interactive: boolean = false, onRate?: (rating: number) => void) => {
        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                        key={star}
                        onClick={() => interactive && onRate && onRate(star)}
                        className={`w-5 h-5 ${interactive ? 'cursor-pointer' : ''} ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                        viewBox="0 0 20 20"
                    >
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                ))}
            </div>
        );
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'Hôm nay';
        if (diffDays === 1) return '1 ngày trước';
        if (diffDays < 7) return `${diffDays} ngày trước`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} tuần trước`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} tháng trước`;
        return date.toLocaleDateString('vi-VN');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-xl font-semibold text-gray-700">Đang tải...</div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-xl font-semibold text-red-500">{error || 'Không tìm thấy sản phẩm'}</div>
                    <Link to="/product" className="mt-4 inline-block text-green-500 hover:text-green-600">
                        ← Quay lại danh sách sản phẩm
                    </Link>
                </div>
            </div>
        );
    }

    const productImages = product.images && product.images.length > 0
        ? product.images.map(img => getImageUrl(img.imageurl))
        : product.imageurl ? [getImageUrl(product.imageurl)] : [];

    return (
        <div className="min-h-screen bg-gray-50">
            <main className="px-4 sm:px-8 md:px-12 lg:px-20 py-5">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-wrap gap-2 py-4 text-sm">
                        <Link to="/home" className="text-gray-500 hover:text-gray-800">Trang chủ</Link>
                        <span className="text-gray-500">/</span>
                        <Link to="/product" className="text-gray-500 hover:text-gray-800">Sản phẩm</Link>
                        <span className="text-gray-500">/</span>
                        {product.categoryname && (
                            <>
                                <span className="text-gray-500">{product.categoryname}</span>
                                <span className="text-gray-500">/</span>
                            </>
                        )}
                        <span className="text-gray-900">{product.name}</span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 mt-4">
                        <div className="flex flex-col gap-4">
                            <div
                                className="w-full bg-center bg-no-repeat bg-cover rounded-xl aspect-square bg-gray-100"
                                style={{ backgroundImage: `url(${mainImage || productImages[0] || 'https://via.placeholder.com/400x300?text=No+Image'})` }}
                            />
                            {productImages.length > 1 && (
                                <div className="grid grid-cols-4 gap-4">
                                    {productImages.slice(0, 4).map((img, index) => (
                                        <div
                                            key={index}
                                            className={`w-full bg-center bg-no-repeat bg-cover rounded-lg aspect-square cursor-pointer transition-all ${mainImage === img ? 'border-2 border-green-500' : 'opacity-70 hover:opacity-100'}`}
                                            style={{ backgroundImage: `url(${img})` }}
                                            onClick={() => setMainImage(img)}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-4 pt-2">
                            <h1 className="text-3xl md:text-4xl font-black text-gray-900">{product.name}</h1>

                            {feedbackStats.total_reviews > 0 && (
                                <div className="flex items-center gap-3">
                                    {renderStars(Math.round(feedbackStats.average_rating))}
                                    <span className="text-sm text-gray-600">
                                        {feedbackStats.average_rating.toFixed(1)} ({feedbackStats.total_reviews} đánh giá)
                                    </span>
                                </div>
                            )}

                            <p className="text-gray-600 text-base">{product.description || 'Sản phẩm chất lượng cao'}</p>

                            <div className="flex flex-wrap gap-4 text-sm">
                                {product.categoryname && (
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold">Danh mục:</span>
                                        <span className="text-gray-600">{product.categoryname}</span>
                                    </div>
                                )}
                                {product.suppliername && (
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold">Nhà cung cấp:</span>
                                        <span className="text-gray-600">{product.suppliername}</span>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-sm">
                                {product.unit && (
                                    <div>
                                        <span className="font-semibold">Đơn vị:</span>
                                        <span className="text-gray-600 ml-2">{product.unit}</span>
                                    </div>
                                )}
                                {product.weight && (
                                    <div>
                                        <span className="font-semibold">Trọng lượng:</span>
                                        <span className="text-gray-600 ml-2">{product.weight} kg</span>
                                    </div>
                                )}
                                {product.storagetemperature && (
                                    <div className="col-span-2">
                                        <span className="font-semibold">Nhiệt độ bảo quản:</span>
                                        <span className="text-gray-600 ml-2">{product.storagetemperature}</span>
                                    </div>
                                )}
                            </div>

                            <p className="text-4xl font-bold text-gray-900 pt-2">
                                {product.price.toLocaleString('vi-VN')}₫
                                {product.unit && <span className="text-xl text-gray-600">/{product.unit}</span>}
                            </p>

                            <div className="flex items-center gap-4 py-4">
                                <label className="font-semibold text-sm">Số lượng:</label>
                                <div className="flex items-center border border-gray-300 rounded-lg">
                                    <button onClick={() => handleQuantityChange('decrease')} className="px-3 py-2 text-lg font-semibold text-gray-700 hover:bg-gray-100 rounded-l-lg">-</button>
                                    <input className="w-12 h-10 text-center border-x border-gray-300 bg-transparent focus:ring-0 focus:outline-none" type="text" value={quantity} readOnly />
                                    <button onClick={() => handleQuantityChange('increase')} className="px-3 py-2 text-lg font-semibold text-gray-700 hover:bg-gray-100 rounded-r-lg">+</button>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                <button onClick={handleAddToCart} className="flex-1 min-w-[150px] h-12 px-6 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    Thêm vào giỏ hàng
                                </button>
                                <button onClick={handleBuyNow} className="flex-1 min-w-[150px] h-12 px-6 bg-green-100 hover:bg-green-200 text-gray-900 rounded-xl font-bold transition-colors">Mua ngay</button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 md:mt-16 border-t border-gray-200 pt-8">
                        <div className="flex border-b border-gray-200">
                            <button onClick={() => setActiveTab('description')} className={`py-3 px-4 text-base font-semibold ${activeTab === 'description' ? 'text-gray-900 border-b-2 border-green-500' : 'text-gray-500 hover:text-gray-900'}`}>Mô tả chi tiết</button>
                            <button onClick={() => setActiveTab('info')} className={`py-3 px-4 text-base font-semibold ${activeTab === 'info' ? 'text-gray-900 border-b-2 border-green-500' : 'text-gray-500 hover:text-gray-900'}`}>Thông tin sản phẩm</button>
                            <button onClick={() => setActiveTab('reviews')} className={`py-3 px-4 text-base font-semibold ${activeTab === 'reviews' ? 'text-gray-900 border-b-2 border-green-500' : 'text-gray-500 hover:text-gray-900'}`}>Đánh giá ({feedbackStats.total_reviews})</button>
                        </div>

                        <div className="py-6 text-gray-700">
                            {activeTab === 'description' && (
                                <div><p className="mb-4 whitespace-pre-line">{product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}</p></div>
                            )}
                            {activeTab === 'info' && (
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div><strong>Tên sản phẩm:</strong><p>{product.name}</p></div>
                                        <div><strong>Giá:</strong><p>{product.price.toLocaleString('vi-VN')}₫/{product.unit}</p></div>
                                        {product.weight && (<div><strong>Trọng lượng:</strong><p>{product.weight} kg</p></div>)}
                                        {product.productiondate && (<div><strong>Ngày sản xuất:</strong><p>{new Date(product.productiondate).toLocaleDateString('vi-VN')}</p></div>)}
                                        {product.expirydate && (<div><strong>Hạn sử dụng:</strong><p>{new Date(product.expirydate).toLocaleDateString('vi-VN')}</p></div>)}
                                        {product.storagetemperature && (<div><strong>Nhiệt độ bảo quản:</strong><p>{product.storagetemperature}</p></div>)}
                                    </div>
                                </div>
                            )}
                            {activeTab === 'reviews' && (
                                <div className="space-y-6">
                                    <div className="bg-white rounded-lg p-6 border border-gray-200">
                                        <h3 className="text-xl font-bold mb-4">Đánh giá từ khách hàng</h3>
                                        {feedbackStats.total_reviews > 0 && (
                                            <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                                                <div className="text-center">
                                                    <div className="text-4xl font-bold text-gray-900">{feedbackStats.average_rating.toFixed(1)}</div>
                                                    {renderStars(Math.round(feedbackStats.average_rating))}
                                                    <div className="text-sm text-gray-600 mt-1">{feedbackStats.total_reviews} đánh giá</div>
                                                </div>
                                            </div>
                                        )}
                                        <form onSubmit={handleSubmitReview} className="mb-8 pb-8 border-b">
                                            <h4 className="font-semibold text-lg mb-4">Viết đánh giá của bạn</h4>
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium mb-2">Đánh giá của bạn</label>
                                                    {renderStars(newReview.rating, true, (rating) => setNewReview({ ...newReview, rating }))}
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium mb-2">Nhận xét</label>
                                                    <textarea value={newReview.comment} onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent" rows={4} placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..." />
                                                </div>
                                                <button type="submit" disabled={submittingReview} className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed">{submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}</button>
                                            </div>
                                        </form>
                                        <div className="space-y-6">
                                            {feedbacks.length === 0 ? (
                                                <p className="text-gray-500 text-center py-8">Chưa có đánh giá nào cho sản phẩm này</p>
                                            ) : (
                                                feedbacks.map((feedback) => (
                                                    <div key={feedback.feedbackid} className="flex gap-4 pb-6 border-b last:border-0">
                                                        <div className="flex-shrink-0">
                                                            <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                                                                {feedback.customer_avatar ? (
                                                                    <img src={getImageUrl(feedback.customer_avatar)} alt={feedback.customer_name || 'User'} className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <span className="text-gray-600 font-semibold text-lg">{(feedback.customer_name || 'U').charAt(0).toUpperCase()}</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <h5 className="font-semibold text-gray-900">{feedback.customer_name || 'Khách hàng'}</h5>
                                                                <span className="text-sm text-gray-500">{formatDate(feedback.createat)}</span>
                                                            </div>
                                                            {renderStars(feedback.rating)}
                                                            {feedback.comment && (<p className="mt-2 text-gray-700">{feedback.comment}</p>)}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {relatedProducts.length > 0 && (
                        <div className="mt-12 md:mt-16 border-t border-gray-200 pt-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Sản phẩm liên quan</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                                {relatedProducts.map((relatedProduct) => (
                                    <Link key={relatedProduct.productid} to={`/product/${relatedProduct.productid}`} className="flex flex-col group cursor-pointer">
                                        <div className="w-full bg-center bg-no-repeat bg-cover rounded-xl aspect-square bg-gray-100" style={{ backgroundImage: `url(${getImageUrl(relatedProduct.imageurl)})` }} />
                                        <div className="py-2">
                                            <h3 className="font-semibold group-hover:text-green-500 transition-colors line-clamp-2">{relatedProduct.name}</h3>
                                            <p className="font-bold text-green-600">{relatedProduct.price.toLocaleString('vi-VN')}₫</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ProductDetail;
