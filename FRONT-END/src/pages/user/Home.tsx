// src/pages/Home.tsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../../api/productService';
import { categoryService } from '../../api/categoryService';
import { Product } from '../../types/product';
import { Category } from '../../types/category';

const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Lấy 4 sản phẩm đầu tiên để hiển thị
        const productsResponse = await productService.getAllProducts(1, 4);
        const categoriesResponse = await categoryService.getAllCategories();

        setFeaturedProducts(productsResponse.data);
        // Đảm bảo categories là một mảng
        setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [categoriesResponse.data]);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError('Không thể tải dữ liệu. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Helper function to get image URL
  const getImageUrl = (product: Product) => {
    if (product.imageurl) {
      // Nếu là URL đầy đủ thì dùng trực tiếp
      if (product.imageurl.startsWith('http')) {
        return product.imageurl;
      }
      // Nếu là đường dẫn local thì thêm base URL
      return `http://localhost:5000${product.imageurl}`;
    }
    // Fallback image nếu không có ảnh
    return 'https://via.placeholder.com/400x300?text=No+Image';
  };

  const certifications = [
    { name: 'VietGAP', icon: '✓' },
    { name: 'GlobalGAP', icon: '✓' },
    { name: 'ISO 22000', icon: '✓' }
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="w-full">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10 py-5">
          <div className="relative min-h-[480px] rounded-xl bg-cover bg-center flex flex-col justify-end px-10 pb-10"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuCrKJ47CyyLxxU-F1nHArxXgOnt8jU7NvU4mTZVBGIhQXnGdJRIignDuIiuMiQwdvGfpLDcQ3wgmzVDG-77KTU6zHC5OA-y05TWlublX3I1ozZd1EG1mMRdtrZWh_2Aci2IsF_UxYrrbkiWGHAfcHJ3OMB9IoeNbFDzuEMyNwyucaqafTKX7ZPAX3r12TMUH9w8YzRwqtIjccJNTdnU3TRdM0FEMLSmW4qH3eAYN6a4CXbmJzzIuAsvjsxgTSFy-l8wbhwWgNy2u0o")`
            }}>
            <div className="max-w-2xl" data-aos="fade-up">
              <h1 className="text-white text-4xl md:text-5xl font-black mb-4" data-aos="fade-up" data-aos-delay="100">
                Tối ưu dinh dưỡng tối đa lợi nhuận
              </h1>
              <p className="text-white text-base md:text-lg mb-6" data-aos="fade-up" data-aos-delay="200">
                Giải pháp thức ăn thủy sản công nghệ cao, tối ưu hóa tăng trưởng và lợi nhuận.
              </p>
              <div className="flex flex-wrap gap-3" data-aos="fade-up" data-aos-delay="300">
                <Link
                  to="/product"
                  className="px-5 py-3 bg-[#13ec6d] text-[#0d1b13] font-bold rounded-lg hover:bg-[#0fd960] transition-colors"
                >
                  Xem Sản Phẩm
                </Link>
                <Link
                  to="/about"
                  className="px-5 py-3 bg-white dark:bg-[#102218] text-[#0d1b13] dark:text-white font-bold rounded-lg hover:bg-[#0fd960] transition-colors"
                >
                  Tìm Hiểu Thêm
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="w-full py-10">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
          <h2 className="text-[#0d1b13] dark:text-white text-2xl font-bold mb-6" data-aos="fade-up">
            Sản phẩm nổi bật
          </h2>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="text-[#0d1b13] dark:text-white text-lg">Đang tải...</div>
            </div>
          ) : error ? (
            <div className="flex justify-center items-center py-20">
              <div className="text-red-500 text-lg">{error}</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredProducts.map((product, index) => (
                <Link
                  key={product.productid}
                  to={`/product/${product.productid}`}
                  className="bg-white dark:bg-[#102218]/50 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                >
                  <div
                    className="w-full aspect-[4/3] bg-cover bg-center"
                    style={{ backgroundImage: `url("${getImageUrl(product)}")` }}
                  />
                  <div className="p-4">
                    <h3 className="text-[#0d1b13] dark:text-white font-medium mb-2">
                      {product.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2 line-clamp-2">
                      {product.description || 'Sản phẩm chất lượng cao'}
                    </p>
                    <p className="text-[#13ec6d] font-bold text-lg mb-4">
                      {product.price.toLocaleString('vi-VN')} ₫/{product.unit}
                    </p>
                    <div className="w-full py-2 bg-[#13ec6d]/20 dark:bg-[#13ec6d]/10 text-[#0d1b13] dark:text-white font-bold rounded-lg hover:bg-[#13ec6d]/30 dark:hover:bg-[#13ec6d]/20 transition-colors text-center">
                      Xem Chi tiết
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section className="w-full py-16 bg-white dark:bg-[#102218]/30">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div
              className="w-full aspect-square rounded-xl bg-cover bg-center"
              style={{
                backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBrAB9RqooHE3q56TG8JZ5ezPM6ZQ38j0WEY-s3LpK77P8Cm4EYCTlXTqLTr3_EvNmT5P7gEgDjP4YAjpg9wT7rx7PbhHlEB6obnVrOUma13apgDVuYeYZHXutezpYprJ2Vod6TUHNZvIliZea0hCHR3idilY9PK3lPz076gaXlbn2Xkp0ve8KjLtAZfJLwdPAaTSnY6C15aGbi1m37nbciGtM6R2s-E7ndSexunlpWyWzrz4PSMBXkqpJpCnp2VGgYVpIn5OZsVmQ')`
              }}
              data-aos="zoom-in"
            />
            <div data-aos="fade-left">
              <h2 className="text-[#0d1b13] dark:text-white text-3xl font-bold mb-4">
                Về Thủy Sản ABC
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed mb-6">
                Với hơn 20 năm kinh nghiệm, Thủy Sản ABC tự hào là nhà cung cấp giải pháp dinh dưỡng hàng đầu cho ngành nuôi trồng thủy sản Việt Nam. Sứ mệnh của chúng tôi là mang đến những sản phẩm chất lượng cao, an toàn và hiệu quả, giúp bà con nông dân tối ưu hóa năng suất và phát triển bền vững. Chúng tôi cam kết đồng hành cùng sự thành công của bạn.
              </p>
              <div className="flex flex-wrap gap-4">
                {certifications.map((cert, index) => (
                  <div key={index} className="flex items-center gap-2" data-aos="fade-up" data-aos-delay={index * 100}>
                    <div className="w-6 h-6 rounded-full bg-[#13ec6d] text-[#0d1b13] flex items-center justify-center font-bold">
                      {cert.icon}
                    </div>
                    <span className="text-[#0d1b13] dark:text-white font-medium">
                      {cert.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Promotion Section */}
      <section className="w-full py-16">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
          <div className="bg-[#13ec6d]/10 dark:bg-[#13ec6d]/5 rounded-xl px-10 py-20 text-center" data-aos="fade-up">
            <h2 className="text-[#0d1b13] dark:text-white text-3xl md:text-4xl font-black mb-4 max-w-3xl mx-auto" data-aos="fade-up" data-aos-delay="100">
              Chương trình khuyến mãi đặc biệt
            </h2>
            <p className="text-[#0d1b13] dark:text-gray-300 text-base mb-8 max-w-3xl mx-auto" data-aos="fade-up" data-aos-delay="200">
              Nhận ngay ưu đãi giảm giá 10% cho đơn hàng đầu tiên và nhiều chương trình hấp dẫn khác đang chờ bạn khám phá.
            </p>
            <button className="px-8 py-3 bg-[#13ec6d] text-[#0d1b13] font-bold rounded-lg hover:bg-[#0fd960] transition-colors" data-aos="fade-up" data-aos-delay="300">
              Xem Ngay
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="w-full py-16 bg-white dark:bg-[#102218]/30">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center" data-aos="flip-up" data-aos-delay="0">
              <div className="text-4xl font-black text-[#13ec6d] mb-2">20+</div>
              <div className="text-[#0d1b13] dark:text-gray-300 text-sm">Năm Kinh Nghiệm</div>
            </div>
            <div className="text-center" data-aos="flip-up" data-aos-delay="100">
              <div className="text-4xl font-black text-[#13ec6d] mb-2">5000+</div>
              <div className="text-[#0d1b13] dark:text-gray-300 text-sm">Khách Hàng</div>
            </div>
            <div className="text-center" data-aos="flip-up" data-aos-delay="200">
              <div className="text-4xl font-black text-[#13ec6d] mb-2">{featuredProducts.length > 0 ? `${featuredProducts.length}+` : '50+'}</div>
              <div className="text-[#0d1b13] dark:text-gray-300 text-sm">Sản Phẩm</div>
            </div>
            <div className="text-center" data-aos="flip-up" data-aos-delay="300">
              <div className="text-4xl font-black text-[#13ec6d] mb-2">100%</div>
              <div className="text-[#0d1b13] dark:text-gray-300 text-sm">Hài Lòng</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;