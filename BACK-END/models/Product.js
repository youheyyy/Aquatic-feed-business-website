const db = require('../config/database');

class Product {
  // Helper method để format dữ liệu sản phẩm
  static formatProduct(product) {
    if (!product) return null;

    return {
      ...product,
      // Map productid -> product_id cho frontend
      product_id: product.productid,
      // Chuyển đổi price từ numeric sang number
      price: product.price ? parseFloat(product.price) : null,
      // Chuyển đổi weight từ numeric sang number nếu có
      weight: product.weight ? parseFloat(product.weight) : null
    };
  }

  // Helper method để format nhiều sản phẩm
  static formatProducts(products) {
    return products.map(product => this.formatProduct(product));
  }

  // Lấy tất cả sản phẩm với phân trang và tìm kiếm
  static async getAll(page = 1, limit = 10, search = '') {
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        p.*,
        c.categoryname,
        s.name as suppliername,
        (
          SELECT imageurl 
          FROM images 
          WHERE productid = p.productid 
          ORDER BY ismain DESC, imageid ASC 
          LIMIT 1
        ) as imageurl
      FROM products p
      LEFT JOIN categories c ON p.categoryid = c.categoryid
      LEFT JOIN suppliers s ON p.supplierid = s.supplierid
      WHERE p.is_deleted = FALSE
    `;

    const params = [];

    if (search) {
      query += ` AND (p.name ILIKE $1 OR p.description ILIKE $1)`;
      params.push(`%${search}%`);
    }

    query += ` ORDER BY p.productid DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    // Đếm tổng số sản phẩm
    let countQuery = `SELECT COUNT(*) FROM products p WHERE p.is_deleted = FALSE`;
    const countParams = [];

    if (search) {
      countQuery += ` AND (p.name ILIKE $1 OR p.description ILIKE $1)`;
      countParams.push(`%${search}%`);
    }

    const countResult = await db.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    return {
      data: this.formatProducts(result.rows),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Lấy sản phẩm theo ID
  static async getById(id) {
    const query = `
    SELECT 
      p.*,
      c.categoryname,
      c.description AS category_description,
      s.name AS suppliername,
      s.contactname AS supplier_contact,
      s.phone AS supplier_phone,
      s.email AS supplier_email,
      COALESCE(
        json_agg(
          json_build_object(
            'imageid', i.imageid,
            'imageurl', i.imageurl,
            'ismain', i.ismain
          )
        ) FILTER (WHERE i.imageid IS NOT NULL), '[]'
      ) AS images
    FROM products p
    LEFT JOIN categories c ON p.categoryid = c.categoryid
    LEFT JOIN suppliers s ON p.supplierid = s.supplierid
    LEFT JOIN images i ON p.productid = i.productid
    WHERE p.productid = $1 AND p.is_deleted = FALSE
    GROUP BY 
      p.productid,
      c.categoryid,
      s.supplierid
  `;

    const result = await db.query(query, [id]);
    return this.formatProduct(result.rows[0]);
  }


  // Tạo sản phẩm mới
  static async create(productData) {
    const {
      supplierid,
      name,
      description,
      unit,
      price,
      expiredate,
      categoryid,
      weight
    } = productData;

    const insertQuery = `
      INSERT INTO products (
        supplierid, name, description, unit, price, 
        expiredate, categoryid, weight
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      supplierid,
      name,
      description,
      unit,
      price,
      expiredate,
      categoryid,
      weight
    ];

    const result = await db.query(insertQuery, values);
    return this.formatProduct(result.rows[0]);
  }

  // Cập nhật sản phẩm
  static async update(id, productData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    // Dynamically build update query
    Object.keys(productData).forEach(key => {
      if (productData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(productData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const updateQuery = `
      UPDATE products 
      SET ${fields.join(', ')}
      WHERE productid = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(updateQuery, values);
    return this.formatProduct(result.rows[0]);
  }

  // Xóa sản phẩm (soft delete)
  static async delete(id) {
    const query = 'UPDATE products SET is_deleted = TRUE WHERE productid = $1 RETURNING *';
    const result = await db.query(query, [id]);
    return this.formatProduct(result.rows[0]);
  }

  // Lấy sản phẩm theo category
  static async getByCategory(categoryId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        p.*,
        c.categoryname,
        s.name as suppliername,
        (
          SELECT imageurl 
          FROM images 
          WHERE productid = p.productid 
          ORDER BY ismain DESC, imageid ASC 
          LIMIT 1
        ) as imageurl
      FROM products p
      LEFT JOIN categories c ON p.categoryid = c.categoryid
      LEFT JOIN suppliers s ON p.supplierid = s.supplierid
      WHERE p.categoryid = $1 AND p.is_deleted = FALSE
      ORDER BY p.productid DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await db.query(query, [categoryId, limit, offset]);

    // Đếm tổng
    const countQuery = 'SELECT COUNT(*) FROM products WHERE categoryid = $1 AND is_deleted = FALSE';
    const countResult = await db.query(countQuery, [categoryId]);
    const total = parseInt(countResult.rows[0].count);

    return {
      data: this.formatProducts(result.rows),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Lấy sản phẩm theo supplier
  static async getBySupplier(supplierId) {
    const query = `
      SELECT 
        p.*,
        c.categoryname
      FROM products p
      LEFT JOIN categories c ON p.categoryid = c.categoryid
      WHERE p.supplierid = $1 AND p.is_deleted = FALSE
      ORDER BY p.name
    `;

    const result = await db.query(query, [supplierId]);
    return this.formatProducts(result.rows);
  }

  // Lấy sản phẩm sắp hết hạn
  static async getExpiringSoon(days = 30) {
    const query = `
      SELECT 
        p.*,
        c.categoryname,
        s.name as suppliername,
        (p.expiredate - CURRENT_DATE) as days_until_expiry
      FROM products p
      LEFT JOIN categories c ON p.categoryid = c.categoryid
      LEFT JOIN suppliers s ON p.supplierid = s.supplierid
      WHERE p.expiredate IS NOT NULL 
        AND p.expiredate <= CURRENT_DATE + $1
        AND p.expiredate > CURRENT_DATE
        AND p.is_deleted = FALSE
      ORDER BY p.expiredate ASC
    `;

    const result = await db.query(query, [days]);
    return this.formatProducts(result.rows);
  }

  // Lấy sản phẩm hết hàng hoặc sắp hết
  static async getLowStock(threshold = 10) {
    const query = `
      SELECT 
        p.*,
        c.categoryname,
        s.name as suppliername
      FROM products p
      LEFT JOIN categories c ON p.categoryid = c.categoryid
      LEFT JOIN suppliers s ON p.supplierid = s.supplierid
      WHERE p.is_deleted = FALSE
      ORDER BY p.productid ASC
    `;

    const result = await db.query(query, [threshold]);
    return this.formatProducts(result.rows);
  }

  // Tìm kiếm sản phẩm theo từ khóa (cho chatbot)
  static async search(searchQuery, limit = 10) {
    const query = `
      SELECT 
        p.*,
        c.categoryname as category_name,
        s.name as suppliername,
        (
          SELECT imageurl 
          FROM images 
          WHERE productid = p.productid 
          ORDER BY ismain DESC, imageid ASC 
          LIMIT 1
        ) as image
      FROM products p
      LEFT JOIN categories c ON p.categoryid = c.categoryid
      LEFT JOIN suppliers s ON p.supplierid = s.supplierid
      WHERE p.is_deleted = FALSE
        AND (p.name ILIKE $1 OR p.description ILIKE $1 OR c.categoryname ILIKE $1)
      ORDER BY 
        CASE 
          WHEN p.name ILIKE $1 THEN 1
          WHEN c.categoryname ILIKE $1 THEN 2
          ELSE 3
        END,
        p.productid DESC
      LIMIT $2
    `;

    const result = await db.query(query, [`%${searchQuery}%`, limit]);
    return this.formatProducts(result.rows);
  }

  // Thống kê sản phẩm
  static async getStatistics() {
    const query = `
      SELECT 
        COUNT(CASE WHEN expiredate <= CURRENT_DATE + 30 THEN 1 END) as expiring_soon,
        COUNT(CASE WHEN expiredate <= CURRENT_DATE THEN 1 END) as expired,
        AVG(price) as average_price
      FROM products p
      WHERE p.is_deleted = FALSE
    `;

    const result = await db.query(query);
    const stats = result.rows[0];

    // Format average_price
    if (stats && stats.average_price) {
      stats.average_price = parseFloat(stats.average_price);
    }

    return stats;
  }
}

module.exports = Product;