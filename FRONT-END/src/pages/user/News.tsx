import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface Article {
    id: number;
    category: string;
    title: string;
    date: string;
    image: string;
}

const NewsPage: React.FC = () => {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    const categories = [
        { id: 'all', label: 'Tất cả' },
        { id: 'company', label: 'Tin công ty' },
        { id: 'industry', label: 'Kiến thức ngành' },
        { id: 'events', label: 'Sự kiện' },
        { id: 'promotion', label: 'Khuyến mãi' }
    ];

    const articles: Article[] = [
        {
            id: 1,
            category: 'Kiến thức ngành',
            title: 'Kỹ thuật cho ăn hiệu quả để tối đa hóa lợi nhuận',
            date: 'Ngày 15 tháng 7, 2024',
            image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=450&fit=crop'
        },
        {
            id: 2,
            category: 'Sự kiện',
            title: 'AquaFeed Inc. tham gia hội thảo Thủy sản Quốc tế 2024',
            date: 'Ngày 10 tháng 7, 2024',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=450&fit=crop'
        },
        {
            id: 3,
            category: 'Tin công ty',
            title: 'Báo cáo hoạt động cộng đồng và phát triển bền vững Q2/2024',
            date: 'Ngày 5 tháng 7, 2024',
            image: 'https://images.unsplash.com/photo-1590845947670-c009801ffa74?w=800&h=450&fit=crop'
        },
        {
            id: 4,
            category: 'Kiến thức ngành',
            title: 'Tầm quan trọng của việc quản lý chất lượng nước trong ao nuôi',
            date: 'Ngày 1 tháng 7, 2024',
            image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=450&fit=crop'
        }
    ];

    const recentPosts = [
        {
            id: 1,
            title: 'Ra mắt dòng sản phẩm tăng trưởng mới cho tôm',
            date: '1 giờ trước',
            image: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?w=200&h=200&fit=crop'
        },
        {
            id: 2,
            title: 'Kỹ thuật cho ăn hiệu quả để tối đa hóa lợi nhuận',
            date: 'Ngày 15 tháng 7, 2024',
            image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=200&h=200&fit=crop'
        },
        {
            id: 3,
            title: 'Tham gia hội thảo Thủy sản Quốc tế 2024',
            date: 'Ngày 10 tháng 7, 2024',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=200&h=200&fit=crop'
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            <main className="flex-1 px-4 md:px-10 lg:px-20 py-10 mx-auto w-full">
                <div className="max-w-7xl mx-auto">
                    {/* Page Title */}
                    <div className="flex flex-wrap justify-between gap-4 items-center">
                        <div className="flex min-w-72 flex-col gap-2">
                            <h1 className="text-slate-900 dark:text-slate-50 text-4xl md:text-5xl font-black leading-tight tracking-tighter font-serif">
                                Tin tức & Sự kiện
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 text-base font-normal leading-normal">
                                Cập nhật những thông tin mới nhất về sản phẩm, hoạt động của công ty và kiến thức ngành.
                            </p>
                        </div>
                    </div>

                    {/* Featured Post */}
                    <div className="mt-8" data-aos="zoom-in">
                        <div
                            className="bg-cover bg-center flex flex-col items-stretch justify-end rounded-xl overflow-hidden group relative min-h-[300px] md:min-h-[400px]"
                            style={{
                                backgroundImage: `linear-gradient(0deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0) 100%), url("https://images.unsplash.com/photo-1565008576549-57569a49371d?w=1200&h=600&fit=crop")`
                            }}
                        >
                            <div className="flex flex-col md:flex-row w-full items-start md:items-end justify-between gap-4 p-6 md:p-8 transform transition-transform duration-500 group-hover:scale-105">
                                <div className="flex max-w-[560px] flex-1 flex-col gap-2">
                                    <h2 className="text-white tracking-tight text-3xl md:text-4xl font-bold leading-tight font-serif">
                                        Ra mắt dòng sản phẩm tăng trưởng mới cho tôm thẻ chân trắng
                                    </h2>
                                    <p className="text-slate-200 text-base font-medium leading-normal">
                                        Tìm hiểu về công nghệ đột phá giúp tối ưu hóa tốc độ phát triển và tỉ lệ sống của tôm.
                                    </p>
                                </div>
                                <button className="flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-blue-600 text-white text-sm font-bold leading-normal tracking-[0.015em] hover:bg-blue-700 transition-colors">
                                    <span>Đọc thêm</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
                        {/* Articles Section */}
                        <div className="lg:col-span-8">
                            {/* Category Filter */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setSelectedCategory(cat.id)}
                                            className={`flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full px-4 transition-colors ${selectedCategory === cat.id
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
                                                }`}
                                        >
                                            <p className="text-sm font-medium leading-normal">{cat.label}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Articles Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                                {articles.map((article, index) => (
                                    <div key={article.id} className="flex flex-col gap-4 group cursor-pointer" data-aos="fade-up" data-aos-delay={index * 100}>
                                        <div className="overflow-hidden rounded-lg">
                                            <img
                                                className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                src={article.image}
                                                alt={article.title}
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <p className="text-blue-600 text-sm font-bold">{article.category}</p>
                                            <h3 className="text-xl font-bold leading-tight font-serif text-slate-900 dark:text-slate-50 group-hover:text-blue-600 dark:group-hover:text-blue-500 transition-colors">
                                                {article.title}
                                            </h3>
                                            <p className="text-slate-500 dark:text-slate-400 text-sm">{article.date}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            <div className="mt-12 flex items-center justify-center gap-2">
                                <button
                                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                {[1, 2, 3].map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg transition-colors ${currentPage === page
                                            ? 'bg-blue-600 text-white font-bold'
                                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 font-medium'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}
                                <button
                                    onClick={() => setCurrentPage(Math.min(3, currentPage + 1))}
                                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <aside className="lg:col-span-4 space-y-8" data-aos="fade-left">
                            {/* Search Bar */}
                            <div className="w-full">
                                <h3 className="text-xl font-bold mb-4 font-serif text-slate-900 dark:text-slate-50">
                                    Tìm kiếm
                                </h3>
                                <div className="flex w-full items-stretch rounded-lg h-12 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                    <div className="flex items-center justify-center pl-4 text-slate-500 dark:text-slate-400">
                                        <Search size={20} />
                                    </div>
                                    <input
                                        type="text"
                                        className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 px-4 text-base"
                                        placeholder="Tìm kiếm bài viết..."
                                    />
                                </div>
                            </div>

                            {/* Categories */}
                            <div>
                                <h3 className="text-xl font-bold mb-4 font-serif text-slate-900 dark:text-slate-50">
                                    Danh mục
                                </h3>
                                <ul className="space-y-2">
                                    <li>
                                        <a href="#" className="flex justify-between items-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-500 transition-colors">
                                            Tin công ty <span className="text-slate-400 dark:text-slate-500 text-sm">8</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="flex justify-between items-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-500 transition-colors">
                                            Kiến thức ngành <span className="text-slate-400 dark:text-slate-500 text-sm">12</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="flex justify-between items-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-500 transition-colors">
                                            Sự kiện <span className="text-slate-400 dark:text-slate-500 text-sm">5</span>
                                        </a>
                                    </li>
                                    <li>
                                        <a href="#" className="flex justify-between items-center text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-500 transition-colors">
                                            Khuyến mãi <span className="text-slate-400 dark:text-slate-500 text-sm">2</span>
                                        </a>
                                    </li>
                                </ul>
                            </div>

                            {/* Recent Posts */}
                            <div>
                                <h3 className="text-xl font-bold mb-4 font-serif text-slate-900 dark:text-slate-50">
                                    Bài viết mới nhất
                                </h3>
                                <div className="space-y-4">
                                    {recentPosts.map((post) => (
                                        <a key={post.id} href="#" className="flex items-center gap-4 group">
                                            <img
                                                className="w-16 h-16 rounded-lg object-cover"
                                                src={post.image}
                                                alt={post.title}
                                            />
                                            <div className="flex-1">
                                                <h4 className="font-bold text-sm leading-snug text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-500 transition-colors">
                                                    {post.title}
                                                </h4>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                    {post.date}
                                                </p>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default NewsPage;