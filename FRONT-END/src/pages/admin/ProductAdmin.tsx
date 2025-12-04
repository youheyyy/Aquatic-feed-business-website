import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight, Package, DollarSign, TrendingUp, AlertCircle, X, Star, Eye } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { productService } from '../../api/productService';
import { Product, ProductStatistics } from '../../types/product';
import { supplierService } from '../../api/supplierService';
import { categoryService } from '../../api/categoryService';
import imageService from '../../api/imageService';
import { Supplier } from '../../types/supplier';
import { Category } from '../../types/category';

const BACKEND_URL = 'http://localhost:5000';
const MySwal = withReactContent(Swal);

interface ProductImage {
  imageid?: number;
  file?: File;
  preview: string;
  ismain: boolean;
}

const ProductAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);

  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '', unit: '', price: undefined, categoryid: undefined,
    description: '', supplierid: undefined, weight: undefined,
    storagetemperature: '', expirydate: '', productiondate: ''
  });

  const [editProduct, setEditProduct] = useState<Partial<Product>>({
    productid: undefined, name: '', unit: '', price: undefined,
    categoryid: undefined, description: '', supplierid: undefined,
    weight: undefined, storagetemperature: '', expirydate: '', productiondate: ''
  });

  const [newProductImages, setNewProductImages] = useState<ProductImage[]>([]);
  const [editProductImages, setEditProductImages] = useState<ProductImage[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [statistics, setStatistics] = useState<ProductStatistics | null>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const limit = 10;

  const getImageUrl = (product: Product): string => {
    if (product.imageurl) {
      if (product.imageurl.startsWith('http')) return product.imageurl;
      return `${BACKEND_URL}${product.imageurl}`;
    }
    if (product.imgproduct) {
      if (product.imgproduct.startsWith('http')) return product.imgproduct;
      return `${BACKEND_URL}${product.imgproduct}`;
    }
    return `${BACKEND_URL}/uploads/default-product.png`;
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productService.getAllProducts(currentPage, limit, searchTerm);
      if (response.success) {
        setProducts(response.data);
        setTotalPages(response.pagination.totalPages);
        setTotalProducts(response.pagination.total);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Không thể tải dữ liệu sản phẩm');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await productService.getStatistics();
      if (response.success) setStatistics(response.data);
    } catch (err) {
      console.error('Error fetching statistics:', err);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const data = await supplierService.getAll();
      setSuppliers(data);
    } catch (err) {
      console.error('Error fetching suppliers:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAllCategories();
      if (response.success && Array.isArray(response.data)) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchStatistics();
    fetchSuppliers();
    fetchCategories();
  }, [currentPage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchProducts();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
    const files = e.target.files;
    if (!files) return;

    const currentImages = isEdit ? editProductImages : newProductImages;
    const setImages = isEdit ? setEditProductImages : setNewProductImages;

    const newImages: ProductImage[] = [];
    const maxImages = 4 - currentImages.length;

    for (let i = 0; i < Math.min(files.length, maxImages); i++) {
      const file = files[i];
      const preview = URL.createObjectURL(file);
      newImages.push({ file, preview, ismain: currentImages.length === 0 && i === 0 });
    }

    setImages([...currentImages, ...newImages]);
  };

  const removeImage = (index: number, isEdit: boolean = false) => {
    const currentImages = isEdit ? editProductImages : newProductImages;
    const setImages = isEdit ? setEditProductImages : setNewProductImages;
    const newImages = currentImages.filter((_, i) => i !== index);
    if (newImages.length > 0 && !newImages.some(img => img.ismain)) {
      newImages[0].ismain = true;
    }
    setImages(newImages);
  };

  const setMainImage = (index: number, isEdit: boolean = false) => {
    const currentImages = isEdit ? editProductImages : newProductImages;
    const setImages = isEdit ? setEditProductImages : setNewProductImages;
    const newImages = currentImages.map((img, i) => ({ ...img, ismain: i === index }));
    setImages(newImages);
  };

  const handleDeleteProduct = async (id: number) => {
    const result = await MySwal.fire({
      title: 'Xác nhận xóa',
      html: `Bạn có chắc chắn muốn xóa sản phẩm này?<br><small class="text-red-600">Hành động này không thể hoàn tác!</small>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    try {
      const response = await productService.deleteProduct(id);
      if (response.success) {
        fetchProducts();
        fetchStatistics();
        await MySwal.fire({
          icon: 'success',
          title: 'Đã xóa!',
          text: 'Xóa sản phẩm thành công!',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    } catch (err) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể xóa sản phẩm',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  const handleCreateProduct = async () => {
    try {
      const response = await productService.createProduct(newProduct);
      if (response.success && response.data) {
        const productId = response.data.productid;

        for (const img of newProductImages) {
          if (img.file) {
            await imageService.uploadImage(img.file, productId, img.ismain);
          }
        }

        setShowAddModal(false);
        fetchProducts();
        fetchStatistics();
        setNewProduct({ name: '', unit: '', price: undefined, categoryid: undefined, description: '', supplierid: undefined });
        setNewProductImages([]);
        await MySwal.fire({
          icon: 'success',
          title: 'Thành công!',
          text: 'Thêm sản phẩm thành công!',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    } catch (err) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể thêm sản phẩm',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  const handleViewClick = (product: Product) => {
    setViewProduct(product);
    setShowViewModal(true);
  };

  const handleEditClick = async (product: Product) => {
    setEditProduct({
      productid: product.productid,
      name: product.name,
      unit: product.unit,
      price: product.price,
      description: product.description,
      categoryid: product.categoryid,
      supplierid: product.supplierid,
      weight: product.weight,
      storagetemperature: product.storagetemperature,
      expirydate: product.expirydate,
      productiondate: product.productiondate
    });

    try {
      const images = await imageService.getImagesByProductId(product.productid);
      setEditProductImages(images.map(img => ({
        imageid: img.imageid,
        preview: img.imageurl.startsWith('http') ? img.imageurl : `${BACKEND_URL}${img.imageurl}`,
        ismain: img.ismain
      })));
    } catch (err) {
      console.error('Error fetching images:', err);
      setEditProductImages([]);
    }

    setShowEditModal(true);
  };

  const handleUpdateProduct = async () => {
    if (!editProduct.productid) return;

    try {
      const response = await productService.updateProduct(editProduct.productid, editProduct);
      if (response.success) {
        for (const img of editProductImages) {
          if (img.file) {
            await imageService.uploadImage(img.file, editProduct.productid, img.ismain);
          } else if (img.imageid) {
            await imageService.updateImage(img.imageid, { ismain: img.ismain });
          }
        }

        setShowEditModal(false);
        fetchProducts();
        fetchStatistics();
        await MySwal.fire({
          icon: 'success',
          title: 'Thành công!',
          text: 'Cập nhật sản phẩm thành công!',
          confirmButtonColor: '#3b82f6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    } catch (err) {
      MySwal.fire({
        icon: 'error',
        title: 'Lỗi!',
        text: 'Không thể cập nhật sản phẩm',
        confirmButtonColor: '#3b82f6'
      });
    }
  };

  const stats = [
    { label: 'Tổng Sản Phẩm', value: (statistics?.total_products ?? 0).toString(), icon: Package, color: '#2563eb', bg: '#eff6ff' },
    { label: 'Giá Trung Bình', value: `${Number(statistics?.average_price ?? 0).toLocaleString('vi-VN')} VNĐ`, icon: DollarSign, color: '#16a34a', bg: '#dcfce7' },
    { label: 'Tổng Tồn Kho', value: (statistics?.total_stock_quantity ?? 0).toString(), icon: TrendingUp, color: '#f97316', bg: '#ffedd5' },
    { label: 'Sắp Hết Hạn', value: (statistics?.expiring_soon ?? 0).toString(), icon: AlertCircle, color: '#ef4444', bg: '#fee2e2' },
  ];

  const filteredProducts = selectedCategory === 'all' ? products : products.filter(p => p.categoryid?.toString() === selectedCategory);

  const renderImageSection = (images: ProductImage[], isEdit: boolean) => (
    <div style={{ marginBottom: '16px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
        Hình ảnh sản phẩm (Tối đa 4 ảnh)
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '12px' }}>
        {images.map((img, idx) => (
          <div key={idx} style={{ position: 'relative', border: '2px solid ' + (img.ismain ? '#2563eb' : '#e5e7eb'), borderRadius: '8px', overflow: 'hidden' }}>
            <img src={img.preview} alt={`Product ${idx + 1}`} style={{ width: '100%', height: '120px', objectFit: 'cover' }} />
            <div style={{ position: 'absolute', top: '4px', right: '4px', display: 'flex', gap: '4px' }}>
              <button onClick={() => setMainImage(idx, isEdit)} style={{ padding: '4px', backgroundColor: img.ismain ? '#2563eb' : 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                <Star size={16} color={img.ismain ? 'white' : '#6b7280'} fill={img.ismain ? 'white' : 'none'} />
              </button>
              <button onClick={() => removeImage(idx, isEdit)} style={{ padding: '4px', backgroundColor: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                <X size={16} color="#ef4444" />
              </button>
            </div>
            <div style={{ position: 'absolute', bottom: '4px', left: '4px', backgroundColor: img.ismain ? '#2563eb' : '#6b7280', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>
              {img.ismain ? 'Ảnh chính' : 'Ảnh phụ'}
            </div>
          </div>
        ))}
      </div>
      {images.length < 4 && (
        <input type="file" accept="image/*" multiple onChange={(e) => handleImageUpload(e, isEdit)} style={{ width: '100%', padding: '8px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
      )}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '24px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ marginBottom: '16px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 8px 0' }}>Quản Lý Sản Phẩm</h1>
            <p style={{ color: '#6b7280', margin: 0 }}>Quản lý toàn bộ sản phẩm của cửa hàng</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '12px', flex: 1, minWidth: '300px' }}>
              <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
                <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={20} />
                <input type="text" placeholder="Tìm kiếm sản phẩm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', paddingLeft: '44px', paddingRight: '16px', paddingTop: '10px', paddingBottom: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', outline: 'none', fontSize: '14px' }} />
              </div>
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ padding: '10px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: 'white', fontSize: '14px', cursor: 'pointer', outline: 'none' }}>
                <option value="all">Tất cả danh mục</option>
                {categories.map(cat => (<option key={cat.categoryid} value={cat.categoryid.toString()}>{cat.categoryname}</option>))}
              </select>
            </div>
            <button onClick={() => setShowAddModal(true)}
              style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500, transition: 'background-color 0.2s' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}>
              <Plus size={20} />Thêm Sản Phẩm
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {stats.map((stat, index) => (
            <div key={index} style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>{stat.label}</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>{stat.value}</div>
                </div>
                <div style={{ width: '56px', height: '56px', backgroundColor: stat.bg, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <stat.icon size={28} style={{ color: stat.color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {error && (<div style={{ backgroundColor: '#fee2e2', border: '1px solid #ef4444', borderRadius: '8px', padding: '16px', marginBottom: '24px', color: '#991b1b' }}>{error}</div>)}

        <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Sản Phẩm</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Danh Mục</th>
                  <th style={{ padding: '16px', textAlign: 'left', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Giá</th>
                  <th style={{ padding: '16px', textAlign: 'center', fontSize: '13px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Thao Tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Đang tải dữ liệu...</td></tr>
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Không tìm thấy sản phẩm nào</td></tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.productid} style={{ borderBottom: '1px solid #e5e7eb', transition: 'background-color 0.2s' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '48px', height: '48px', backgroundColor: '#f3f4f6', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', overflow: 'hidden' }}>
                            {product.imageurl ? (<img src={getImageUrl(product)} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />) : (<Package size={24} color="#9ca3af" />)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: '#1f2937', fontSize: '14px' }}>{product.name}</div>
                            <div style={{ fontSize: '13px', color: '#6b7280' }}>ID: #{product.productid}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px', fontSize: '14px', color: '#4b5563' }}>{product.categoryname || 'N/A'}</td>
                      <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600, color: '#1f2937' }}>{Number(product.price).toLocaleString('vi-VN')} VNĐ</td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                          <button onClick={() => handleViewClick(product)}
                            style={{ padding: '8px', backgroundColor: '#f0fdf4', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s' }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dcfce7'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f0fdf4'}>
                            <Eye size={16} style={{ color: '#16a34a' }} />
                          </button>
                          <button onClick={() => handleEditClick(product)}
                            style={{ padding: '8px', backgroundColor: '#eff6ff', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s' }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dbeafe'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#eff6ff'}>
                            <Edit2 size={16} style={{ color: '#2563eb' }} />
                          </button>
                          <button onClick={() => handleDeleteProduct(product.productid)}
                            style={{ padding: '8px', backgroundColor: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s' }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fecaca'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}>
                            <Trash2 size={16} style={{ color: '#ef4444' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderTop: '1px solid #e5e7eb' }}>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              Hiển thị <span style={{ fontWeight: 600 }}>{((currentPage - 1) * limit) + 1}-{Math.min(currentPage * limit, totalProducts)}</span> trong <span style={{ fontWeight: 600 }}>{totalProducts}</span> sản phẩm
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                style={{ padding: '8px 12px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '6px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', opacity: currentPage === 1 ? 0.5 : 1 }}>
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <button key={page} onClick={() => setCurrentPage(page)}
                    style={{ padding: '8px 12px', backgroundColor: currentPage === page ? '#2563eb' : 'white', color: currentPage === page ? 'white' : '#1f2937', border: currentPage === page ? 'none' : '1px solid #e5e7eb', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 }}>
                    {page}
                  </button>
                );
              })}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                style={{ padding: '8px 12px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '6px', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', opacity: currentPage === totalPages ? 0.5 : 1 }}>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* View Product Modal */}
      {showViewModal && viewProduct && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowViewModal(false)}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '700px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>Chi Tiết Sản Phẩm</h2>
              <button onClick={() => setShowViewModal(false)} style={{ padding: '8px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                <X size={20} color="#6b7280" />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ width: '200px', height: '200px', backgroundColor: '#f3f4f6', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {viewProduct.imageurl ? (
                  <img src={getImageUrl(viewProduct)} alt={viewProduct.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <Package size={80} color="#9ca3af" />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '8px' }}>{viewProduct.name}</h3>
                <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>ID: #{viewProduct.productid}</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#16a34a', marginBottom: '12px' }}>{Number(viewProduct.price).toLocaleString('vi-VN')} VNĐ</div>
                <div style={{ display: 'inline-block', padding: '6px 12px', backgroundColor: '#eff6ff', color: '#2563eb', borderRadius: '6px', fontSize: '13px', fontWeight: 500 }}>
                  {viewProduct.categoryname || 'N/A'}
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Đơn vị</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{viewProduct.unit || 'N/A'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Trọng lượng</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{viewProduct.weight ? `${viewProduct.weight} kg` : 'N/A'}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Nhà cung cấp</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>
                    {suppliers.find(s => s.supplierid === viewProduct.supplierid)?.name || 'N/A'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Nhiệt độ bảo quản</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>{viewProduct.storagetemperature || 'N/A'}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Ngày sản xuất</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>
                    {viewProduct.productiondate ? new Date(viewProduct.productiondate).toLocaleDateString('vi-VN') : 'N/A'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Hạn sử dụng</div>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: '#1f2937' }}>
                    {viewProduct.expirydate ? new Date(viewProduct.expirydate).toLocaleDateString('vi-VN') : 'N/A'}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Mô tả</div>
                <div style={{ fontSize: '15px', color: '#1f2937', lineHeight: '1.6' }}>
                  {viewProduct.description || 'Không có mô tả'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
              <button onClick={() => setShowViewModal(false)}
                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowAddModal(false)}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Thêm Sản Phẩm Mới</h2>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Tên sản phẩm *</label>
              <input type="text" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Mô tả</label>
              <textarea value={newProduct.description || ''} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} rows={3}
                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Đơn vị *</label>
                <input type="text" value={newProduct.unit} onChange={(e) => setNewProduct({ ...newProduct, unit: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Giá *</label>
                <input type="number" value={newProduct.price || ''} onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Danh mục *</label>
                <select value={newProduct.categoryid || ''} onChange={(e) => setNewProduct({ ...newProduct, categoryid: Number(e.target.value) })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}>
                  <option value="">Chọn danh mục</option>
                  {categories.map(cat => (<option key={cat.categoryid} value={cat.categoryid}>{cat.categoryname}</option>))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Nhà cung cấp</label>
                <select value={newProduct.supplierid || ''} onChange={(e) => setNewProduct({ ...newProduct, supplierid: e.target.value ? Number(e.target.value) : undefined })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}>
                  <option value="">Chọn nhà cung cấp</option>
                  {suppliers.map(sup => (<option key={sup.supplierid} value={sup.supplierid}>{sup.name}</option>))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Trọng lượng (kg)</label>
                <input type="number" value={newProduct.weight || ''} onChange={(e) => setNewProduct({ ...newProduct, weight: e.target.value ? Number(e.target.value) : undefined })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Nhiệt độ bảo quản</label>
                <input type="text" value={newProduct.storagetemperature || ''} onChange={(e) => setNewProduct({ ...newProduct, storagetemperature: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Ngày sản xuất</label>
                <input type="date" value={newProduct.productiondate || ''} onChange={(e) => setNewProduct({ ...newProduct, productiondate: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Hạn sử dụng</label>
                <input type="date" value={newProduct.expirydate || ''} onChange={(e) => setNewProduct({ ...newProduct, expirydate: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
            </div>

            {renderImageSection(newProductImages, false)}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowAddModal(false)} disabled={loading}
                style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 500, opacity: loading ? 0.6 : 1 }}>
                Hủy
              </button>
              <button onClick={handleCreateProduct} disabled={loading}
                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 500, opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Đang thêm...' : 'Thêm Sản Phẩm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setShowEditModal(false)}>
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px', maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Chỉnh Sửa Sản Phẩm</h2>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Tên sản phẩm *</label>
              <input type="text" value={editProduct.name} onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Mô tả</label>
              <textarea value={editProduct.description || ''} onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })} rows={3}
                style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', resize: 'vertical' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Đơn vị *</label>
                <input type="text" value={editProduct.unit} onChange={(e) => setEditProduct({ ...editProduct, unit: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Giá *</label>
                <input type="number" value={editProduct.price} onChange={(e) => setEditProduct({ ...editProduct, price: Number(e.target.value) })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Danh mục *</label>
                <select value={editProduct.categoryid || ''} onChange={(e) => setEditProduct({ ...editProduct, categoryid: Number(e.target.value) })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}>
                  <option value="">Chọn danh mục</option>
                  {categories.map(cat => (<option key={cat.categoryid} value={cat.categoryid}>{cat.categoryname}</option>))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Nhà cung cấp</label>
                <select value={editProduct.supplierid || ''} onChange={(e) => setEditProduct({ ...editProduct, supplierid: e.target.value ? Number(e.target.value) : undefined })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', backgroundColor: 'white' }}>
                  <option value="">Chọn nhà cung cấp</option>
                  {suppliers.map(sup => (<option key={sup.supplierid} value={sup.supplierid}>{sup.name}</option>))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Trọng lượng (kg)</label>
                <input type="number" value={editProduct.weight || ''} onChange={(e) => setEditProduct({ ...editProduct, weight: e.target.value ? Number(e.target.value) : undefined })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Nhiệt độ bảo quản</label>
                <input type="text" value={editProduct.storagetemperature || ''} onChange={(e) => setEditProduct({ ...editProduct, storagetemperature: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Ngày sản xuất</label>
                <input type="date" value={editProduct.productiondate?.split('T')[0] || ''} onChange={(e) => setEditProduct({ ...editProduct, productiondate: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>Hạn sử dụng</label>
                <input type="date" value={editProduct.expirydate?.split('T')[0] || ''} onChange={(e) => setEditProduct({ ...editProduct, expirydate: e.target.value })}
                  style={{ width: '100%', padding: '10px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px' }} />
              </div>
            </div>

            {renderImageSection(editProductImages, true)}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowEditModal(false)} disabled={loading}
                style={{ padding: '10px 20px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 500, opacity: loading ? 0.6 : 1 }}>
                Hủy
              </button>
              <button onClick={handleUpdateProduct} disabled={loading}
                style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', fontWeight: 500, opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Đang cập nhật...' : 'Cập Nhật'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductAdmin;