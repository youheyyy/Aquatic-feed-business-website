// controllers/imageController.js
const Image = require('../models/Image');

// Lấy tất cả images
exports.getAllImages = async (req, res) => {
  try {
    const images = await Image.getAll();
    res.status(200).json({
      success: true,
      count: images.length,
      data: images
    });
  } catch (error) {
    console.error('Error getting all images:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy danh sách hình ảnh',
      error: error.message
    });
  }
};

// Lấy image theo ID
exports.getImageById = async (req, res) => {
  try {
    const { id } = req.params;
    const image = await Image.getById(id);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hình ảnh'
      });
    }

    res.status(200).json({
      success: true,
      data: image
    });
  } catch (error) {
    console.error('Error getting image by id:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy thông tin hình ảnh',
      error: error.message
    });
  }
};

// Lấy tất cả images của một product
exports.getImagesByProductId = async (req, res) => {
  try {
    const { productId } = req.params;
    const images = await Image.getByProductId(productId);

    res.status(200).json({
      success: true,
      count: images.length,
      data: images
    });
  } catch (error) {
    console.error('Error getting images by product:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy hình ảnh sản phẩm',
      error: error.message
    });
  }
};

// Lấy ảnh chính của product
exports.getMainImage = async (req, res) => {
  try {
    const { productId } = req.params;
    const image = await Image.getMainImage(productId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy ảnh chính cho sản phẩm này'
      });
    }

    res.status(200).json({
      success: true,
      data: image
    });
  } catch (error) {
    console.error('Error getting main image:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi lấy ảnh chính',
      error: error.message
    });
  }
};

// Tạo image mới
exports.createImage = async (req, res) => {
  try {
    const { imageurl, ismain, productid } = req.body;

    // Validate dữ liệu
    if (!imageurl) {
      return res.status(400).json({
        success: false,
        message: 'URL hình ảnh là bắt buộc'
      });
    }

    const newImage = await Image.create({
      imageurl,
      ismain: ismain || false,
      productid
    });

    res.status(201).json({
      success: true,
      message: 'Tạo hình ảnh thành công',
      data: newImage
    });
  } catch (error) {
    console.error('Error creating image:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi tạo hình ảnh',
      error: error.message
    });
  }
};

// Upload nhiều ảnh
exports.uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Không có file nào được upload'
      });
    }

    const { productid } = req.body;
    const uploadedImages = [];

    // Lưu thông tin các ảnh vào database
    for (const file of req.files) {
      const imageUrl = `/uploads/${file.filename}`;

      // Tạo record trong database
      const newImage = await Image.create({
        imageurl: imageUrl,
        ismain: false,
        productid: productid || null
      });

      uploadedImages.push(newImage);
    }

    // Nếu chỉ upload 1 ảnh, trả về ảnh đó trực tiếp (để tương thích với frontend)
    if (uploadedImages.length === 1) {
      return res.status(201).json({
        success: true,
        message: 'Upload ảnh thành công',
        data: uploadedImages[0]
      });
    }

    // Nếu upload nhiều ảnh, trả về mảng
    res.status(201).json({
      success: true,
      message: `Upload thành công ${uploadedImages.length} ảnh`,
      count: uploadedImages.length,
      data: uploadedImages
    });
  } catch (error) {
    console.error('Error uploading images:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi upload ảnh',
      error: error.message
    });
  }
};

// Cập nhật image
exports.updateImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { imageurl, ismain, productid } = req.body;

    // Kiểm tra image có tồn tại không
    const existingImage = await Image.getById(id);
    if (!existingImage) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hình ảnh'
      });
    }

    const updatedImage = await Image.update(id, {
      imageurl,
      ismain,
      productid
    });

    res.status(200).json({
      success: true,
      message: 'Cập nhật hình ảnh thành công',
      data: updatedImage
    });
  } catch (error) {
    console.error('Error updating image:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi cập nhật hình ảnh',
      error: error.message
    });
  }
};

// Đặt ảnh chính cho product
exports.setMainImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { productid } = req.body;

    if (!productid) {
      return res.status(400).json({
        success: false,
        message: 'Product ID là bắt buộc'
      });
    }

    // Kiểm tra image có tồn tại không
    const existingImage = await Image.getById(id);
    if (!existingImage) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hình ảnh'
      });
    }

    const mainImage = await Image.setMainImage(id, productid);

    res.status(200).json({
      success: true,
      message: 'Đặt ảnh chính thành công',
      data: mainImage
    });
  } catch (error) {
    console.error('Error setting main image:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi đặt ảnh chính',
      error: error.message
    });
  }
};

// Xóa image
exports.deleteImage = async (req, res) => {
  try {
    const { id } = req.params;

    // Kiểm tra image có tồn tại không
    const existingImage = await Image.getById(id);
    if (!existingImage) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy hình ảnh'
      });
    }

    await Image.delete(id);

    res.status(200).json({
      success: true,
      message: 'Xóa hình ảnh thành công'
    });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa hình ảnh',
      error: error.message
    });
  }
};

// Xóa tất cả images của một product
exports.deleteImagesByProductId = async (req, res) => {
  try {
    const { productId } = req.params;

    const deletedImages = await Image.deleteByProductId(productId);

    res.status(200).json({
      success: true,
      message: `Đã xóa ${deletedImages.length} hình ảnh của sản phẩm`,
      count: deletedImages.length
    });
  } catch (error) {
    console.error('Error deleting images by product:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi khi xóa hình ảnh sản phẩm',
      error: error.message
    });
  }
};