// src/components/chatbot/ProductCard.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useChatbot } from '../../contexts/ChatbotContext';
import { ProductRecommendation } from '../../types/chatbot';

interface ProductCardProps {
    product: ProductRecommendation;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const { addToCart } = useCart();
    const { toggleChatbot } = useChatbot();

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    };

    const getImageUrl = (image?: string) => {
        // Nếu không có ảnh, dùng placeholder
        if (!image || image === 'null' || image === 'undefined') {
            console.log('No image for product:', product.name);
            return 'https://via.placeholder.com/150?text=No+Image';
        }

        // Nếu đã là URL đầy đủ
        if (image.startsWith('http')) {
            return image;
        }

        // Nếu là path local, thêm base URL
        const imageUrl = `http://localhost:5000${image.startsWith('/') ? image : '/' + image}`;
        console.log('Image URL for', product.name, ':', imageUrl);
        return imageUrl;
    };

    const handleAddToCart = () => {
        addToCart({
            productid: product.product_id,
            name: product.name,
            price: product.price,
            imageurl: product.image,
            unit: 'kg'
        });
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200">
            <div className="flex gap-3 p-3">
                {/* Product Image */}
                <div className="flex-shrink-0 w-20 h-20 bg-gray-100 rounded-md overflow-hidden">
                    <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            console.error('Image load error for:', product.name);
                            e.currentTarget.src = 'https://via.placeholder.com/150?text=No+Image';
                        }}
                    />
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-800 line-clamp-2 mb-1">
                        {product.name}
                    </h4>
                    <p className="text-xs text-gray-500 mb-2">
                        {product.category_name || 'Chưa phân loại'}
                    </p>
                    <p className="text-sm font-bold text-blue-600">
                        {formatPrice(product.price)}
                    </p>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 px-3 pb-3">
                <Link
                    to={`/product/${product.product_id}`}
                    onClick={toggleChatbot}
                    className="flex-1 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors text-center"
                >
                    Xem chi tiết
                </Link>
                <button
                    onClick={handleAddToCart}
                    className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                >
                    Thêm vào giỏ
                </button>
            </div>
        </div>
    );
};

export default ProductCard;
