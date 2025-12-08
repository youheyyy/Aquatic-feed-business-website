const db = require('../config/database');

const Feedback = {
  // Lấy tất cả feedback
  getAll: async () => {
    const query = `
      SELECT 
        f.feedbackid,
        f.customerid,
        f.productid,
        f.rating,
        f.comment,
        f.createat,
        f.updateat,
        COALESCE(c.fullname, 'Unknown') as customer_name,
        u.avata as customer_avatar,
        COALESCE(p.name, 'Unknown Product') as product_name,
        i.imageurl as product_image
      FROM feedback f
      LEFT JOIN customers c ON f.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      LEFT JOIN products p ON f.productid = p.productid
      LEFT JOIN images i ON p.productid = i.productid AND i.ismain = true
      ORDER BY f.createat DESC
    `;
    const result = await db.query(query);
    return result.rows;
  },

  // Lấy feedback theo ID
  getById: async (id) => {
    const query = `
      SELECT 
        f.feedbackid,
        f.customerid,
        f.productid,
        f.rating,
        f.comment,
        f.createat,
        f.updateat,
        c.fullname as customer_name,
        c.email as customer_email,
        u.avata as customer_avatar,
        p.name as product_name,
        p.price as product_price,
        i.imageurl as product_image
      FROM feedback f
      LEFT JOIN customers c ON f.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      LEFT JOIN products p ON f.productid = p.productid
      LEFT JOIN images i ON p.productid = i.productid AND i.ismain = true
      WHERE f.feedbackid = $1
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  },

  // Lấy feedback theo customer
  getByCustomerId: async (customerId) => {
    const query = `
      SELECT 
        f.feedbackid,
        f.customerid,
        f.productid,
        f.rating,
        f.comment,
        f.createat,
        f.updateat,
        p.name as product_name,
        i.imageurl as product_image
      FROM feedback f
      LEFT JOIN products p ON f.productid = p.productid
      LEFT JOIN images i ON p.productid = i.productid AND i.ismain = true
      WHERE f.customerid = $1
      ORDER BY f.createat DESC
    `;
    const result = await db.query(query, [customerId]);
    return result.rows;
  },

  // Lấy feedback theo product
  getByProductId: async (productId) => {
    const query = `
      SELECT 
        f.feedbackid,
        f.customerid,
        f.productid,
        f.rating,
        f.comment,
        f.createat,
        f.updateat,
        c.fullname as customer_name,
        u.avata as customer_avatar
      FROM feedback f
      LEFT JOIN customers c ON f.customerid = c.customerid
      LEFT JOIN users u ON c.userid = u.userid
      WHERE f.productid = $1
      ORDER BY f.createat DESC
    `;
    const result = await db.query(query, [productId]);
    return result.rows;
  },

  // Lấy rating trung bình của sản phẩm
  getAverageRating: async (productId) => {
    const query = `
      SELECT 
        AVG(rating) as average_rating,
        COUNT(*) as total_reviews
      FROM feedback
      WHERE productid = $1
    `;
    const result = await db.query(query, [productId]);
    return result.rows[0];
  },

  // Tạo feedback mới
  create: async (feedbackData) => {
    const { customerid, productid, rating, comment } = feedbackData;
    const query = `
      INSERT INTO feedback (customerid, productid, rating, comment, createat, updateat)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      RETURNING *
    `;
    const result = await db.query(query, [customerid, productid, rating, comment]);
    return result.rows[0];
  },

  // Cập nhật feedback
  update: async (id, feedbackData) => {
    const { rating, comment } = feedbackData;
    const query = `
      UPDATE feedback
      SET rating = $1, comment = $2, updateat = NOW()
      WHERE feedbackid = $3
      RETURNING *
    `;
    const result = await db.query(query, [rating, comment, id]);
    return result.rows[0];
  },

  // Xóa feedback
  delete: async (id) => {
    const query = 'DELETE FROM feedback WHERE feedbackid = $1 RETURNING *';
    const result = await db.query(query, [id]);
    return result.rows[0];
  },

  // Kiểm tra feedback tồn tại
  exists: async (id) => {
    const query = 'SELECT feedbackid FROM feedback WHERE feedbackid = $1';
    const result = await db.query(query, [id]);
    return result.rows.length > 0;
  },

  // Kiểm tra customer đã feedback cho product chưa
  checkExistingFeedback: async (customerId, productId) => {
    const query = `
      SELECT feedbackid 
      FROM feedback 
      WHERE customerid = $1 AND productid = $2
    `;
    const result = await db.query(query, [customerId, productId]);
    return result.rows[0];
  }
};

module.exports = Feedback;