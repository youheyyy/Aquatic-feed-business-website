const db = require('../config/database');

class Cart {
  // Lấy tất cả items trong giỏ hàng của customer
  static async getByCustomerId(customerId) {
    const query = `
      SELECT 
        c.*,
        p.name as productname,
        p.description,
        p.unit,
        p.weight,
        cat.categoryname,
        s.name as suppliername,
        COALESCE(c.imageurl, i.imageurl) as imageurl,
        (c.quantity * c.unitprice) as subtotal
      FROM cart c
      LEFT JOIN products p ON c.productid = p.productid
      LEFT JOIN categories cat ON p.categoryid = cat.categoryid
      LEFT JOIN suppliers s ON p.supplierid = s.supplierid
      LEFT JOIN images i ON p.productid = i.productid AND i.ismain = true
      WHERE c.customerid = $1
      ORDER BY c.createdat DESC
    `;

    const result = await db.query(query, [customerId]);
    return result.rows;
  }

  // Lấy một cart item cụ thể
  static async getById(cartId) {
    const query = `
      SELECT 
        c.*,
        p.name as productname,
        p.description,
        p.unit,
        i.imageurl
      FROM cart c
      LEFT JOIN products p ON c.productid = p.productid
      LEFT JOIN images i ON p.productid = i.productid AND i.ismain = true
      WHERE c.cartid = $1
    `;

    const result = await db.query(query, [cartId]);
    return result.rows[0];
  }

  // Kiểm tra xem sản phẩm đã có trong giỏ hàng chưa
  static async findByCustomerAndProduct(customerId, productId) {
    const query = `
      SELECT * FROM cart 
      WHERE customerid = $1 AND productid = $2
    `;

    const result = await db.query(query, [customerId, productId]);
    return result.rows[0];
  }

  // Thêm sản phẩm vào giỏ hàng
  static async create(cartData) {
    const { customerid, productid, quantity, unitprice, imageurl } = cartData;

    const query = `
      INSERT INTO cart (customerid, productid, quantity, unitprice, imageurl)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [customerid, productid, quantity, unitprice, imageurl];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Cập nhật số lượng sản phẩm trong giỏ hàng
  static async updateQuantity(cartId, quantity) {
    const query = `
      UPDATE cart 
      SET quantity = $1, updatedat = CURRENT_TIMESTAMP
      WHERE cartid = $2
      RETURNING *
    `;

    const result = await db.query(query, [quantity, cartId]);
    return result.rows[0];
  }

  // Cập nhật cart item (quantity và unitprice)
  static async update(cartId, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined && key !== 'cartid') {
        fields.push(`${key} = $${paramCount}`);
        values.push(updateData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    fields.push(`updatedat = CURRENT_TIMESTAMP`);
    values.push(cartId);

    const query = `
      UPDATE cart 
      SET ${fields.join(', ')}
      WHERE cartid = $${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Xóa một item khỏi giỏ hàng
  static async delete(cartId) {
    const query = 'DELETE FROM cart WHERE cartid = $1 RETURNING *';
    const result = await db.query(query, [cartId]);
    return result.rows[0];
  }

  // Xóa tất cả items trong giỏ hàng của customer
  static async clearByCustomerId(customerId) {
    const query = 'DELETE FROM cart WHERE customerid = $1 RETURNING *';
    const result = await db.query(query, [customerId]);
    return result.rows;
  }

  // Tính tổng giá trị giỏ hàng
  static async getTotalByCustomerId(customerId) {
    const query = `
      SELECT 
        COUNT(*) as total_items,
        SUM(quantity) as total_quantity,
        SUM(quantity * unitprice) as total_amount
      FROM cart
      WHERE customerid = $1
    `;

    const result = await db.query(query, [customerId]);
    return result.rows[0];
  }

  // Merge cart items (khi thêm sản phẩm đã có trong giỏ)
  static async mergeCartItem(customerId, productId, quantity, unitprice, imageurl) {
    const existingItem = await this.findByCustomerAndProduct(customerId, productId);

    if (existingItem) {
      // Cập nhật quantity, unitprice và imageurl
      const newQuantity = existingItem.quantity + quantity;
      const query = `
        UPDATE cart 
        SET quantity = $1, unitprice = $2, imageurl = $3, updatedat = CURRENT_TIMESTAMP
        WHERE cartid = $4
        RETURNING *
      `;
      const result = await db.query(query, [newQuantity, unitprice, imageurl, existingItem.cartid]);
      return result.rows[0];
    } else {
      // Tạo mới
      return await this.create({ customerid: customerId, productid: productId, quantity, unitprice, imageurl });
    }
  }
}

module.exports = Cart;
