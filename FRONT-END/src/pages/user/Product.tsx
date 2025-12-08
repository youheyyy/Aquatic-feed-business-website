import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../../api/productService';
import { categoryService } from '../../api/categoryService';
import { Product } from '../../types/product';
import { Category } from '../../types/category';
import { useCart } from '../../contexts/CartContext';

const ProductManagement = () => {
    const { addToCart } = useCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>('');

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
    const [priceRange, setPriceRange] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);
    const limit = 12;

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await categoryService.getAllCategories(true);
                if (response.success && response.data) {
                    setCategories(Array.isArray(response.data) ? response.data : [response.data]);
                }
            } catch (err) {
                console.error('Error fetching categories:', err);
            }
        };
        fetchCategories();
    }, []);

    // Fetch products
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError('');

                let response;
                if (selectedCategory !== 'all') {
                    response = await productService.getProductsByCategory(selectedCategory as number, currentPage, limit);
                } else {
                    response = await productService.getAllProducts(currentPage, limit, searchTerm);
                }

                if (response.success && response.data) {
                    setProducts(response.data);
                    if (response.pagination) {
                        setTotalPages(response.pagination.totalPages);
                        setTotalProducts(response.pagination.total);
                    }
                }
            } catch (err: any) {
                setError(err.message || 'Không thể tải danh sách sản phẩm');
                setProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [currentPage, selectedCategory, searchTerm]);

    // Filter products by price
    const filteredProducts = products.filter(product => {
        let matchesPrice = true;
        if (priceRange === 'under500') matchesPrice = product.price < 500000;
        else if (priceRange === '500to1000') matchesPrice = product.price >= 500000 && product.price <= 1000000;
        else if (priceRange === 'over1000') matchesPrice = product.price > 1000000;
        return matchesPrice;
    });

    // Sort products
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortBy === 'priceAsc') return a.price - b.price;
        if (sortBy === 'priceDesc') return b.price - a.price;
        if (sortBy === 'newest') return (b.productid || 0) - (a.productid || 0);
        return 0;
    });

    // Get image URL
    const getImageUrl = (product: Product) => {
        if (product.imageurl) {
            return product.imageurl.startsWith('http')
                ? product.imageurl
                : `http://localhost:5000${product.imageurl}`;
        }
        return 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=400&fit=crop';
    };

    // Handle page change
    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb */}
                <div className="mb-8" data-aos="fade-down">
                    <div className="flex items-center gap-2 mb-4 text-sm">
                        <Link to="/home" className="text-gray-500 hover:text-emerald-500">Trang chủ</Link>
                        <span className="text-gray-400">/</span>
                        <span className="text-gray-900 dark:text-white font-medium">Thức ăn thủy sản</span>
                    </div>

                    <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-2">Danh mục Thức ăn Thủy sản</h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Khám phá {totalProducts} sản phẩm thức ăn thủy sản chất lượng cao của chúng tôi.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Filters */}
                    <aside className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 sticky top-24" data-aos="fade-right">
                            <h3 className="text-lg font-bold mb-6 text-gray-900 dark:text-white">Bộ lọc</h3>

                            {/* Search */}
                            <div className="mb-6">
                                <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-200">Tìm kiếm</h4>
                                <input
                                    type="text"
                                    placeholder="Tìm sản phẩm..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                                />
                            </div>

                            {/* Category Filter */}
                            <div className="mb-6">
                                <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-200">Loại sản phẩm</h4>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="category"
                                            checked={selectedCategory === 'all'}
                                            onChange={() => {
                                                setSelectedCategory('all');
                                                setCurrentPage(1);
                                            }}
                                            className="w-4 h-4 text-emerald-500 focus:ring-emerald-500"
                                        />
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Tất cả</span>
                                    </label>
                                    {categories.map(cat => (
                                        <label key={cat.categoryid} className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="category"
                                                checked={selectedCategory === cat.categoryid}
                                                onChange={() => {
                                                    setSelectedCategory(cat.categoryid);
                                                    setCurrentPage(1);
                                                }}
                                                className="w-4 h-4 text-emerald-500 focus:ring-emerald-500"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">
                                                {cat.categoryname}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Price Filter */}
                            <div className="mb-6">
                                <h4 className="font-semibold mb-3 text-gray-900 dark:text-gray-200">Khoảng giá</h4>
                                <div className="space-y-2">
                                    {[
                                        { value: 'all', label: 'Tất cả' },
                                        { value: 'under500', label: 'Dưới 500.000đ' },
                                        { value: '500to1000', label: '500.000đ - 1.000.000đ' },
                                        { value: 'over1000', label: 'Trên 1.000.000đ' }
                                    ].map(price => (
                                        <label key={price.value} className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="radio"
                                                name="price"
                                                checked={priceRange === price.value}
                                                onChange={() => setPriceRange(price.value)}
                                                className="w-4 h-4 text-emerald-500 focus:ring-emerald-500"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">{price.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Products Area */}
                    <div className="lg:col-span-3">
                        {/* Sorting and View Toggle */}
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                            <div className="flex gap-2">
                                {[
                                    { value: 'newest', label: 'Mới nhất' },
                                    { value: 'priceAsc', label: 'Giá tăng dần' },
                                    { value: 'priceDesc', label: 'Giá giảm dần' }
                                ].map(sort => (
                                    <button
                                        key={sort.value}
                                        onClick={() => setSortBy(sort.value)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${sortBy === sort.value
                                            ? 'bg-white dark:bg-gray-800 ring-2 ring-emerald-500 text-gray-900 dark:text-white'
                                            : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-emerald-500'
                                            }`}
                                    >
                                        {sort.label}
                                    </button>
                                ))}
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => setViewMode('grid')}
                                    className={`p-2 rounded-lg ${viewMode === 'grid'
                                        ? 'bg-emerald-500/20 text-emerald-600'
                                        : 'bg-white dark:bg-gray-800 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                        }`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setViewMode('list')}
                                    className={`p-2 rounded-lg ${viewMode === 'list'
                                        ? 'bg-emerald-500/20 text-emerald-600'
                                        : 'bg-white dark:bg-gray-800 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                        }`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Loading State */}
                        {loading && (
                            <div className="flex justify-center items-center py-20">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
                            </div>
                        )}

                        {/* Error State */}
                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
                                {error}
                            </div>
                        )}

                        {/* Product Grid/List */}
                        {!loading && !error && (
                            <>
                                <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 gap-6' : 'space-y-4'}>
                                    {sortedProducts.map((product, index) => (
                                        <div
                                            key={product.productid}
                                            className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
                                            data-aos="fade-up"
                                            data-aos-delay={index * 50}
                                        >
                                            {/* Image with hover overlay */}
                                            <div className="relative group mb-3 overflow-hidden rounded-lg">
                                                <img
                                                    src={getImageUrl(product)}
                                                    alt={product.name}
                                                    className="w-full aspect-square object-cover"
                                                    onError={(e) => {
                                                        const target = e.target as HTMLImageElement;
                                                        target.src = 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=400&fit=crop';
                                                    }}
                                                />
                                                {/* Overlay with eye icon - appears on hover */}
                                                <Link
                                                    to={`/product/${product.productid}`}
                                                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                                >
                                                    <div className="bg-white dark:bg-gray-800 p-3 rounded-full transform scale-0 group-hover:scale-100 transition-transform duration-300">
                                                        <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    </div>
                                                </Link>
                                            </div>
                                            <div className="flex items-end justify-between">
                                                <div className="flex-1">
                                                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">{product.name}</h3>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{product.categoryname || 'Chưa phân loại'}</p>
                                                    <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                                                        {product.price.toLocaleString('vi-VN')}đ
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => addToCart({
                                                        productid: product.productid,
                                                        name: product.name,
                                                        price: product.price,
                                                        unit: product.unit,
                                                        imageurl: product.imageurl
                                                    })}
                                                    className="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition-all hover:scale-110 shadow-lg"
                                                    title="Thêm vào giỏ hàng"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Empty State */}
                                {sortedProducts.length === 0 && (
                                    <div className="text-center py-20">
                                        <p className="text-gray-500 dark:text-gray-400 text-lg">Không tìm thấy sản phẩm nào</p>
                                    </div>
                                )}

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <nav className="flex items-center justify-center gap-2 mt-12">
                                        <button
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className="p-2 rounded-lg bg-white dark:bg-gray-800 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                            </svg>
                                        </button>

                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            let pageNum: number;
                                            if (totalPages <= 5) {
                                                pageNum = i + 1;
                                            } else if (currentPage <= 3) {
                                                pageNum = i + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + i;
                                            } else {
                                                pageNum = currentPage - 2 + i;
                                            }

                                            return (
                                                <button
                                                    key={i}
                                                    onClick={() => handlePageChange(pageNum)}
                                                    className={`w-10 h-10 rounded-lg font-medium text-sm ${pageNum === currentPage
                                                        ? 'bg-emerald-500 text-white'
                                                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}

                                        <button
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            className="p-2 rounded-lg bg-white dark:bg-gray-800 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </button>
                                    </nav>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ProductManagement;