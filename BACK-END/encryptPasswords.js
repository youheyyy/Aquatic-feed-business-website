// encryptPasswords.js - Script để mã hóa tất cả mật khẩu trong database
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

// Cấu hình kết nối database (thay đổi theo thông tin của bạn)
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'aquafeed_management',
  password: '123', // Thay bằng password của bạn
  port: 5432,
});

const db = {
  query: (text, params) => pool.query(text, params),
  end: () => pool.end()
};

async function encryptAllPasswords() {
  try {
    console.log('🔄 Bắt đầu mã hóa mật khẩu...\n');

    // Lấy tất cả users có mật khẩu chưa mã hóa
    const query = 'SELECT userid, username, password FROM users';
    const result = await db.query(query);
    const users = result.rows;

    if (users.length === 0) {
      console.log('❌ Không có user nào trong database');
      return;
    }

    console.log(`📊 Tìm thấy ${users.length} users\n`);

    let successCount = 0;
    let skipCount = 0;

    for (const user of users) {
      try {
        // Kiểm tra xem mật khẩu đã được mã hóa chưa
        // Bcrypt hash luôn bắt đầu với $2a$, $2b$, hoặc $2y$ và có độ dài 60 ký tự
        const isAlreadyHashed = user.password.startsWith('$2') && user.password.length === 60;

        if (isAlreadyHashed) {
          console.log(`⏭️  Skip: ${user.username} (đã được mã hóa)`);
          skipCount++;
          continue;
        }

        // Mã hóa mật khẩu
        const hashedPassword = await bcrypt.hash(user.password, 10);

        // Cập nhật vào database
        const updateQuery = 'UPDATE users SET password = $1 WHERE userid = $2';
        await db.query(updateQuery, [hashedPassword, user.userid]);

        console.log(`✅ Đã mã hóa: ${user.username}`);
        successCount++;

      } catch (error) {
        console.error(`❌ Lỗi khi mã hóa user ${user.username}:`, error.message);
      }
    }

    console.log('\n' + '='.repeat(50));
    console.log(`✅ Hoàn thành!`);
    console.log(`   - Đã mã hóa: ${successCount} users`);
    console.log(`   - Đã bỏ qua: ${skipCount} users (đã mã hóa trước đó)`);
    console.log(`   - Tổng cộng: ${users.length} users`);
    console.log('='.repeat(50));

  } catch (error) {
    console.error('❌ Lỗi:', error);
  } finally {
    // Đóng kết nối database
    await db.end();
    process.exit(0);
  }
}

// Chạy script
encryptAllPasswords();