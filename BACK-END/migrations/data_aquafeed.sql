-- ================================================
-- DỮ LIỆU MẪU CHO HỆ THỐNG QUẢN LÝ THỨC ĂN THỦY SẢN
-- ================================================

-- 1. BẢNG ROLES (3 quyền)
INSERT INTO roles (roleid, rolename) VALUES
(1, 'Admin'),
(2, 'User'),
(3, 'Employee');

-- 2. BẢNG USERS (3 tài khoản mẫu cho 3 quyền)
INSERT INTO users (userid, username, password, phone, email, roleid, avata) VALUES
(1, 'admin', 'admin123', '0901234567', 'admin@aquafeed.vn', 1, 'https://i.pravatar.cc/150?img=1'),
(2, 'user001', 'user123', '0912345678', 'user001@gmail.com', 2, 'https://i.pravatar.cc/150?img=2'),
(3, 'employee320', 'employee123', '0923456789', 'employee320@aquafeed.vn', 3, 'https://i.pravatar.cc/150?img=3');

-- 3. BẢNG CUSTOMERS (Mã khách hàng bắt đầu từ 001)
INSERT INTO customers (customerid, userid, fullname, address, city) VALUES
(1, 2, 'Nguyễn Văn An', '123 Đường Nguyễn Huệ', 'Cần Thơ'),
(2, NULL, 'Trần Thị Bình', '456 Đường Trần Hưng Đạo', 'Vĩnh Long'),
(3, NULL, 'Lê Văn Cường', '789 Đường Lê Lợi', 'Đồng Tháp'),
(4, NULL, 'Phạm Thị Dung', '321 Đường Hùng Vương', 'An Giang'),
(5, NULL, 'Hoàng Văn Em', '654 Đường Phan Đình Phùng', 'Tiền Giang');

-- 4. BẢNG EMPLOYEES (15 nhân viên, mã từ 320 xuống)
INSERT INTO employees (employeeid, userid, fullname, position, salary, gender, phone, email) VALUES
(320, 3, 'Võ Thị Hoa', 'Quản lý kho', 12000000, 'Nữ', '0923456789', 'nv320@aquafeed.vn'),
(319, NULL, 'Đặng Văn Kiên', 'Nhân viên bán hàng', 8500000, 'Nam', '0934567890', 'nv319@aquafeed.vn'),
(318, NULL, 'Ngô Thị Lan', 'Nhân viên kế toán', 9500000, 'Nữ', '0945678901', 'nv318@aquafeed.vn'),
(317, NULL, 'Bùi Văn Minh', 'Tài xế giao hàng', 7500000, 'Nam', '0956789012', 'nv317@aquafeed.vn'),
(316, NULL, 'Phan Thị Nga', 'Nhân viên tư vấn', 8000000, 'Nữ', '0967890123', 'nv316@aquafeed.vn'),
(315, NULL, 'Lý Văn Phong', 'Thủ kho', 7000000, 'Nam', '0978901234', 'nv315@aquafeed.vn'),
(314, NULL, 'Trương Thị Quỳnh', 'Nhân viên marketing', 9000000, 'Nữ', '0989012345', 'nv314@aquafeed.vn'),
(313, NULL, 'Hồ Văn Sơn', 'Nhân viên bán hàng', 8500000, 'Nam', '0990123456', 'nv313@aquafeed.vn'),
(312, NULL, 'Đỗ Thị Tâm', 'Nhân viên chăm sóc khách hàng', 8000000, 'Nữ', '0901234568', 'nv312@aquafeed.vn'),
(311, NULL, 'Vũ Văn Tùng', 'Tài xế giao hàng', 7500000, 'Nam', '0912345679', 'nv311@aquafeed.vn'),
(310, NULL, 'Mai Thị Uyên', 'Nhân viên bán hàng', 8500000, 'Nữ', '0923456780', 'nv310@aquafeed.vn'),
(309, NULL, 'Dương Văn Việt', 'Kỹ thuật viên', 10000000, 'Nam', '0934567891', 'nv309@aquafeed.vn'),
(308, NULL, 'Lâm Thị Xuân', 'Nhân viên tư vấn', 8000000, 'Nữ', '0945678902', 'nv308@aquafeed.vn'),
(307, NULL, 'Chu Văn Yên', 'Nhân viên kho', 7000000, 'Nam', '0956789013', 'nv307@aquafeed.vn'),
(306, NULL, 'Đinh Thị Ánh', 'Nhân viên kế toán', 9500000, 'Nữ', '0967890124', 'nv306@aquafeed.vn');

-- 5. BẢNG CATEGORIES (Danh mục sản phẩm)
INSERT INTO categories (categoryid, categoryname, description, imagecategory) VALUES
(1, 'Thức ăn cá tra', 'Thức ăn chuyên dụng cho cá tra các giai đoạn', 'https://images.unsplash.com/photo-1535591273668-578e31182c4f?w=500'),
(2, 'Thức ăn tôm', 'Thức ăn công nghiệp cho tôm sú, tôm thẻ', 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=500'),
(3, 'Thức ăn cá rô phi', 'Thức ăn chất lượng cao cho cá rô phi', 'https://images.unsplash.com/photo-1544943910-4c1dc44aab44?w=500'),
(4, 'Thức ăn cá lóc', 'Thức ăn giàu protein cho cá lóc', 'https://images.unsplash.com/photo-1534043464124-3be32fe000c9?w=500'),
(5, 'Phụ gia thủy sản', 'Vitamin, khoáng chất bổ sung', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=500'),
(6, 'Thức ăn cá chép', 'Thức ăn cho cá chép giống và thịt', 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=500');

-- 6. BẢNG SUPPLIERS (10 nhà cung cấp)
INSERT INTO suppliers (supplierid, name, contactname, phone, email, address, contractdate, icon) VALUES
(1, 'Công ty TNHH Thức ăn Thủy sản Cargill Việt Nam', 'Nguyễn Minh Tuấn', '02923456789', 'contact@cargill.com.vn', '123 KCN Trà Nóc, Cần Thơ', '2020-01-15', 'https://logo.clearbit.com/cargill.com'),
(2, 'Công ty CP Thức ăn Thủy sản Việt Thắng', 'Trần Văn Thắng', '02923456790', 'info@vietthang.com.vn', '456 Đường 30/4, Cần Thơ', '2019-03-20', 'https://logo.clearbit.com/vietthang.com'),
(3, 'Tập đoàn Thức ăn Chăn nuôi CP Việt Nam', 'Lê Thị Hương', '02923456791', 'cpvietnam@cp.com.vn', '789 Quốc lộ 1A, Long An', '2018-06-10', 'https://logo.clearbit.com/cpvietnam.com'),
(4, 'Công ty TNHH Proconco', 'Phạm Đức Anh', '02923456792', 'sales@proconco.com.vn', '321 KCN Long Hậu, Long An', '2021-02-28', 'https://logo.clearbit.com/proconco.com'),
(5, 'Công ty CP Thức ăn Thủy sản NTACO', 'Hoàng Văn Nam', '02923456793', 'contact@ntaco.com.vn', '654 Đường Trần Hưng Đạo, Bến Tre', '2019-11-05', 'https://logo.clearbit.com/ntaco.com'),
(6, 'Công ty TNHH Thức ăn De Heus', 'Võ Thị Lan', '02923456794', 'vietnam@deheus.com', '987 KCN Mỹ Tho, Tiền Giang', '2020-08-15', 'https://logo.clearbit.com/deheus.com'),
(7, 'Công ty CP Thức ăn GreenFeed Việt Nam', 'Đặng Minh Quân', '02923456795', 'info@greenfeed.com.vn', '159 Quốc lộ 50, Vĩnh Long', '2018-12-20', 'https://logo.clearbit.com/greenfeed.com'),
(8, 'Công ty TNHH Thức ăn Dabaco', 'Ngô Văn Phú', '02923456796', 'sales@dabaco.com.vn', '753 Đường Hùng Vương, Đồng Tháp', '2021-04-10', 'https://logo.clearbit.com/dabaco.com'),
(9, 'Công ty CP Thức ăn Thủy sản Vĩnh Hoàn', 'Bùi Thị Mai', '02923456797', 'contact@vinhhoan.com', '951 KCN Hậu Giang, Hậu Giang', '2019-07-22', 'https://logo.clearbit.com/vinhhoan.com'),
(10, 'Công ty TNHH Thức ăn UniPresident Việt Nam', 'Phan Văn Đức', '02923456798', 'vietnam@uni-president.com', '357 Quốc lộ 1A, An Giang', '2020-10-30', 'https://logo.clearbit.com/uni-president.com');

-- 7. BẢNG PRODUCTS (25 sản phẩm thức ăn thủy sản)
INSERT INTO products (productid, supplierid, categoryid, name, description, unit, price, expiredate, weight) VALUES
(1, 1, 1, 'Thức ăn cá tra giai đoạn giống 1', 'Thức ăn viên nổi cho cá tra từ 1-5cm, giàu protein 40%', 'Bao', 550000, '2025-12-31', 30.00),
(2, 1, 1, 'Thức ăn cá tra giai đoạn thịt 1', 'Thức ăn viên chìm cho cá tra 200-500g, protein 32%', 'Bao', 480000, '2025-12-31', 30.00),
(3, 2, 2, 'Thức ăn tôm sú giai đoạn giống', 'Thức ăn bột mịn cho tôm sú PL10-PL30, protein 45%', 'Bao', 650000, '2025-11-30', 20.00),
(4, 2, 2, 'Thức ăn tôm thẻ chân trắng', 'Thức ăn viên nhỏ cho tôm thẻ nuôi thương phẩm, protein 38%', 'Bao', 580000, '2025-11-30', 20.00),
(5, 3, 3, 'Thức ăn cá rô phi giai đoạn 1', 'Thức ăn viên nổi cho cá rô phi từ 10-50g, protein 35%', 'Bao', 420000, '2026-01-31', 30.00),
(6, 3, 3, 'Thức ăn cá rô phi giai đoạn 2', 'Thức ăn viên nổi cho cá rô phi từ 50-200g, protein 32%', 'Bao', 390000, '2026-01-31', 30.00),
(7, 4, 4, 'Thức ăn cá lóc giống', 'Thức ăn viên nổi cho cá lóc từ 5-20g, protein 42%', 'Bao', 680000, '2025-12-31', 25.00),
(8, 4, 4, 'Thức ăn cá lóc thương phẩm', 'Thức ăn viên nổi cho cá lóc từ 200g trở lên, protein 38%', 'Bao', 620000, '2025-12-31', 25.00),
(9, 5, 5, 'Vitamin tổng hợp cho thủy sản', 'Bổ sung vitamin A, D3, E, C cho tôm cá, tăng sức đề kháng', 'Hộp', 350000, '2026-06-30', 1.00),
(10, 5, 5, 'Men tiêu hóa thủy sản', 'Probiotics giúp cải thiện tiêu hóa, tăng hấp thu thức ăn', 'Hộp', 280000, '2026-06-30', 1.00),
(11, 6, 6, 'Thức ăn cá chép giống', 'Thức ăn viên nhỏ cho cá chép từ 5-30g, protein 36%', 'Bao', 450000, '2025-12-31', 30.00),
(12, 6, 6, 'Thức ăn cá chép thương phẩm', 'Thức ăn viên cho cá chép từ 200g trở lên, protein 30%', 'Bao', 400000, '2025-12-31', 30.00),
(13, 7, 1, 'Thức ăn cá tra giai đoạn 2', 'Thức ăn viên chìm cho cá tra 100-200g, protein 34%', 'Bao', 500000, '2026-01-31', 30.00),
(14, 7, 2, 'Thức ăn tôm sú thương phẩm', 'Thức ăn viên cho tôm sú từ 20g trở lên, protein 40%', 'Bao', 720000, '2025-11-30', 20.00),
(15, 8, 3, 'Thức ăn cá rô phi đỏ', 'Thức ăn chuyên dụng cho cá rô phi đỏ, tăng màu sắc', 'Bao', 480000, '2026-02-28', 30.00),
(16, 8, 5, 'Khoáng chất tổng hợp', 'Bổ sung canxi, photpho, magiê cho tôm cá', 'Hộp', 320000, '2026-08-31', 1.00),
(17, 9, 1, 'Thức ăn cá tra cao cấp', 'Thức ăn viên nổi công nghệ cao, protein 36%, ít ô nhiễm', 'Bao', 600000, '2026-01-31', 30.00),
(18, 9, 2, 'Thức ăn tôm hữu cơ', 'Thức ăn tôm organic, không chất tạo màu, protein 42%', 'Bao', 850000, '2025-12-31', 20.00),
(19, 10, 4, 'Thức ăn cá lóc đầu đàn', 'Thức ăn viên lớn cho cá lóc bố mẹ, protein 40%', 'Bao', 700000, '2026-01-31', 25.00),
(20, 10, 5, 'Chất tạo màu tự nhiên', 'Astaxanthin chiết xuất từ tảo, tăng màu sắc tự nhiên', 'Hộp', 450000, '2026-06-30', 0.50),
(21, 1, 2, 'Thức ăn tôm càng xanh', 'Thức ăn viên chìm cho tôm càng xanh, protein 35%', 'Bao', 520000, '2025-12-31', 20.00),
(22, 2, 4, 'Thức ăn cá quả giống', 'Thức ăn viên nổi cho cá quả từ 10-50g, protein 38%', 'Bao', 560000, '2026-02-28', 25.00),
(23, 3, 5, 'Enzyme tiêu hóa thủy sản', 'Bổ sung enzyme amylase, protease, lipase', 'Hộp', 380000, '2026-09-30', 1.00),
(24, 4, 1, 'Thức ăn cá tra xuất khẩu', 'Thức ăn đạt tiêu chuẩn ASC, protein 33%, không kháng sinh', 'Bao', 650000, '2026-03-31', 30.00),
(25, 5, 3, 'Thức ăn cá rô phi công nghệ cao', 'Thức ăn viên nổi, FCR thấp, protein 36%', 'Bao', 520000, '2026-02-28', 30.00);

-- 8. BẢNG ORDERS (5 đơn hàng)
INSERT INTO orders (orderid, customerid, orderdate, totalamount, status) VALUES
(1, 1, '2024-11-15 08:30:00', 2350000, 'Đã giao'),
(2, 2, '2024-11-18 10:15:00', 4200000, 'Đã giao'),
(3, 3, '2024-11-22 14:20:00', 1580000, 'Đang giao'),
(4, 4, '2024-11-25 09:45:00', 3650000, 'Đang xử lý'),
(5, 5, '2024-11-28 16:30:00', 2890000, 'Đã xác nhận');

-- 9. BẢNG ORDERDETAILS (Chi tiết 5 đơn hàng)
INSERT INTO orderdetails (orderdetailid, orderid, productid, quantity, unitprice) VALUES
-- Đơn hàng 1
(1, 1, 1, 2, 550000),
(2, 1, 5, 3, 420000),
-- Đơn hàng 2
(3, 2, 3, 4, 650000),
(4, 2, 9, 3, 350000),
(5, 2, 14, 2, 720000),
-- Đơn hàng 3
(6, 3, 11, 2, 450000),
(7, 3, 16, 2, 320000),
-- Đơn hàng 4
(8, 4, 7, 3, 680000),
(9, 4, 13, 2, 500000),
(10, 4, 19, 2, 700000),
-- Đơn hàng 5
(11, 5, 2, 3, 480000),
(12, 5, 21, 2, 520000),
(13, 5, 23, 2, 380000);

-- 10. BẢNG PAYMENT (5 thanh toán)
INSERT INTO payment (paymentid, orderid, method, amount, paymentdate) VALUES
(1, 1, 'Chuyển khoản', 2350000, '2024-11-15 09:00:00'),
(2, 2, 'Tiền mặt', 4200000, '2024-11-18 11:00:00'),
(3, 3, 'Chuyển khoản', 1580000, '2024-11-22 15:00:00'),
(4, 4, 'Chuyển khoản', 3650000, '2024-11-25 10:30:00'),
(5, 5, 'Tiền mặt', 2890000, '2024-11-28 17:00:00');

-- 11. BẢNG FEEDBACK (Mỗi sản phẩm 5 đánh giá - tổng 125 đánh giá cho 25 sản phẩm)
-- Sản phẩm 1
INSERT INTO feedback (feedbackid, customerid, productid, rating, comment, createat) VALUES
(1, 1, 1, 5, 'Sản phẩm rất tốt, cá tra ăn khoẻ, tăng trọng nhanh', '2024-11-16 10:00:00'),
(2, 2, 1, 4, 'Chất lượng ổn, giá hợp lý', '2024-11-17 14:30:00'),
(3, 3, 1, 5, 'Cá ăn rất ngon, không sót thức ăn', '2024-11-18 09:15:00'),
(4, 4, 1, 4, 'Đóng gói cẩn thận, giao hàng nhanh', '2024-11-19 16:45:00'),
(5, 5, 1, 5, 'Sẽ tiếp tục đặt hàng ở shop', '2024-11-20 11:20:00'),

-- Sản phẩm 2
(6, 1, 2, 4, 'Thức ăn chất lượng tốt cho cá tra giai đoạn thịt', '2024-11-16 11:00:00'),
(7, 2, 2, 5, 'Cá ăn rất mau, tăng trọng đều', '2024-11-17 15:30:00'),
(8, 3, 2, 4, 'Giá cả phải chăng, phù hợp với người nuôi', '2024-11-18 10:15:00'),
(9, 4, 2, 5, 'Rất hài lòng với sản phẩm này', '2024-11-19 17:45:00'),
(10, 5, 2, 4, 'Thức ăn tốt, FCR thấp', '2024-11-20 12:20:00'),

-- Sản phẩm 3
(11, 1, 3, 5, 'Thức ăn tôm sú rất tốt, tôm ăn mạnh', '2024-11-16 12:00:00'),
(12, 2, 3, 5, 'Protein cao, tôm lớn nhanh', '2024-11-17 16:30:00'),
(13, 3, 3, 4, 'Chất lượng ổn định', '2024-11-18 11:15:00'),
(14, 4, 3, 5, 'Rất đáng mua, sẽ giới thiệu cho bạn bè', '2024-11-19 18:45:00'),
(15, 5, 3, 4, 'Tôm khỏe mạnh sau khi sử dụng', '2024-11-20 13:20:00'),

-- Sản phẩm 4
(16, 1, 4, 4, 'Thức ăn tôm thẻ chất lượng', '2024-11-16 13:00:00'),
(17, 2, 4, 5, 'Tôm ăn rất ngon, tỷ lệ sống cao', '2024-11-17 17:30:00'),
(18, 3, 4, 4, 'Giá hợp lý, chất lượng tốt', '2024-11-18 12:15:00'),
(19, 4, 4, 5, 'Shop giao hàng nhanh, sản phẩm đúng như mô tả', '2024-11-19 19:45:00'),
(20, 5, 4, 4, 'Sẽ đặt thêm ở lần sau', '2024-11-20 14:20:00'),

-- Sản phẩm 5
(21, 1, 5, 5, 'Cá rô phi ăn khoẻ, lớn nhanh', '2024-11-16 14:00:00'),
(22, 2, 5, 4, 'Thức ăn tốt, không bị ôi', '2024-11-17 18:30:00'),
(23, 3, 5, 5, 'Rất hài lòng với sản phẩm', '2024-11-18 13:15:00'),
(24, 4, 5, 4, 'Chất lượng đáng tin cậy', '2024-11-19 20:45:00'),
(25, 5, 5, 5, 'Shop tư vấn nhiệt tình', '2024-11-20 15:20:00'),

-- Sản phẩm 6
(26, 1, 6, 4, 'Cá rô phi giai đoạn 2 ăn rất mạnh', '2024-11-16 15:00:00'),
(27, 2, 6, 5, 'FCR thấp, tiết kiệm chi phí', '2024-11-17 19:30:00'),
(28, 3, 6, 4, 'Sản phẩm chất lượng', '2024-11-18 14:15:00'),
(29, 4, 6, 5, 'Cá khỏe, bệnh ít', '2024-11-19 21:45:00'),
(30, 5, 6, 4, 'Giá tốt, sẽ mua lại', '2024-11-20 16:20:00'),

-- Sản phẩm 7
(31, 1, 7, 5, 'Thức ăn cá lóc giống rất tốt', '2024-11-17 10:00:00'),
(32, 2, 7, 5, 'Cá lóc ăn ngon, lớn đều', '2024-11-18 14:30:00'),
(33, 3, 7, 4, 'Protein cao, phù hợp cá lóc', '2024-11-19 09:15:00'),
(34, 4, 7, 5, 'Rất hài lòng, sẽ ủng hộ shop lâu dài', '2024-11-20 16:45:00'),
(35, 5, 7, 4, 'Chất lượng ổn định', '2024-11-21 11:20:00'),

-- Sản phẩm 8
(36, 1, 8, 4, 'Cá lóc thương phẩm ăn mạnh', '2024-11-17 11:00:00'),
(37, 2, 8, 5, 'Sản phẩm đúng như mô tả', '2024-11-18 15:30:00'),
(38, 3, 8, 4, 'Giá cả hợp lý', '2024-11-19 10:15:00'),
(39, 4, 8, 5, 'Cá khỏe mạnh, tăng trọng tốt', '2024-11-20 17:45:00'),
(40, 5, 8, 4, 'Sẽ tiếp tục ủng hộ shop', '2024-11-21 12:20:00'),

-- Sản phẩm 9
(41, 1, 9, 5, 'Vitamin tổng hợp rất tốt cho tôm cá', '2024-11-17 12:00:00'),
(42, 2, 9, 5, 'Sau khi dùng, cá khỏe hơn hẳn', '2024-11-18 16:30:00'),
(43, 3, 9, 4, 'Bổ sung vitamin hiệu quả', '2024-11-19 11:15:00'),
(44, 4, 9, 5, 'Tôm cá ít bệnh hơn', '2024-11-20 18:45:00'),
(45, 5, 9, 4, 'Đóng gói tốt, hàng chính hãng', '2024-11-21 13:20:00'),

-- Sản phẩm 10
(46, 1, 10, 4, 'Men tiêu hóa giúp cá ăn tốt hơn', '2024-11-17 13:00:00'),
(47, 2, 10, 5, 'Hiệu quả rõ rệt sau 1 tuần', '2024-11-18 17:30:00'),
(48, 3, 10, 4, 'Giá hợp lý, chất lượng tốt', '2024-11-19 12:15:00'),
(49, 4, 10, 5, 'Sản phẩm chính hãng, đáng tin cậy', '2024-11-20 19:45:00'),
(50, 5, 10, 4, 'Tôm cá tiêu hóa tốt', '2024-11-21 14:20:00'),

-- Sản phẩm 11
(51, 1, 11, 5, 'Cá chép giống ăn rất ngon', '2024-11-17 14:00:00'),
(52, 2, 11, 4, 'Thức ăn chất lượng', '2024-11-18 18:30:00'),
(53, 3, 11, 5, 'Cá lớn nhanh, đều', '2024-11-19 13:15:00'),
(54, 4, 11, 4, 'Giá tốt so với thị trường', '2024-11-20 20:45:00'),
(55, 5, 11, 5, 'Rất hài lòng', '2024-11-21 15:20:00'),

-- Sản phẩm 12
(56, 1, 12, 4, 'Cá chép thương phẩm ăn mạnh', '2024-11-17 15:00:00'),
(57, 2, 12, 5, 'FCR thấp, tiết kiệm chi phí', '2024-11-18 19:30:00'),
(58, 3, 12, 4, 'Sản phẩm ổn định', '2024-11-19 14:15:00'),
(59, 4, 12, 5, 'Cá khỏe mạnh', '2024-11-20 21:45:00'),
(60, 5, 12, 4, 'Sẽ mua lại', '2024-11-21 16:20:00'),

-- Sản phẩm 13
(61, 1, 13, 5, 'Thức ăn cá tra giai đoạn 2 rất tốt', '2024-11-18 10:00:00'),
(62, 2, 13, 4, 'Cá tra ăn ngon', '2024-11-19 14:30:00'),
(63, 3, 13, 5, 'Chất lượng cao', '2024-11-20 09:15:00'),
(64, 4, 13, 4, 'Đóng gói cẩn thận', '2024-11-21 16:45:00'),
(65, 5, 13, 5, 'Shop uy tín', '2024-11-22 11:20:00'),

-- Sản phẩm 14
(66, 1, 14, 5, 'Tôm sú ăn rất mạnh', '2024-11-18 11:00:00'),
(67, 2, 14, 5, 'Protein cao, tôm lớn nhanh', '2024-11-19 15:30:00'),
(68, 3, 14, 4, 'Sản phẩm tốt', '2024-11-20 10:15:00'),
(69, 4, 14, 5, 'Rất hài lòng', '2024-11-21 17:45:00'),
(70, 5, 14, 4, 'Tôm khỏe mạnh', '2024-11-22 12:20:00'),

-- Sản phẩm 15
(71, 1, 15, 4, 'Cá rô phi đỏ có màu đẹp', '2024-11-18 12:00:00'),
(72, 2, 15, 5, 'Thức ăn tăng màu hiệu quả', '2024-11-19 16:30:00'),
(73, 3, 15, 4, 'Chất lượng ổn', '2024-11-20 11:15:00'),
(74, 4, 15, 5, 'Cá có màu sắc đẹp', '2024-11-21 18:45:00'),
(75, 5, 15, 4, 'Sẽ đặt lại', '2024-11-22 13:20:00'),

-- Sản phẩm 16
(76, 1, 16, 5, 'Khoáng chất bổ sung tốt', '2024-11-18 13:00:00'),
(77, 2, 16, 4, 'Tôm cá khỏe hơn', '2024-11-19 17:30:00'),
(78, 3, 16, 5, 'Hiệu quả rõ rệt', '2024-11-20 12:15:00'),
(79, 4, 16, 4, 'Giá hợp lý', '2024-11-21 19:45:00'),
(80, 5, 16, 5, 'Sản phẩm chính hãng', '2024-11-22 14:20:00'),

-- Sản phẩm 17
(81, 1, 17, 5, 'Thức ăn cá tra cao cấp rất tốt', '2024-11-18 14:00:00'),
(82, 2, 17, 5, 'Cá tra ăn khoẻ, ít ô nhiễm', '2024-11-19 18:30:00'),
(83, 3, 17, 4, 'Công nghệ cao', '2024-11-20 13:15:00'),
(84, 4, 17, 5, 'Đáng đồng tiền', '2024-11-21 20:45:00'),
(85, 5, 17, 4, 'Chất lượng xuất sắc', '2024-11-22 15:20:00'),

-- Sản phẩm 18
(86, 1, 18, 5, 'Thức ăn tôm hữu cơ tuyệt vời', '2024-11-18 15:00:00'),
(87, 2, 18, 5, 'Tôm khỏe, không chất tạo màu', '2024-11-19 19:30:00'),
(88, 3, 18, 4, 'An toàn cho tôm', '2024-11-20 14:15:00'),
(89, 4, 18, 5, 'Giá cao nhưng xứng đáng', '2024-11-21 21:45:00'),
(90, 5, 18, 5, 'Sản phẩm organic chất lượng', '2024-11-22 16:20:00'),

-- Sản phẩm 19
(91, 1, 19, 4, 'Cá lóc đầu đàn ăn tốt', '2024-11-19 10:00:00'),
(92, 2, 19, 5, 'Viên to, phù hợp cá lớn', '2024-11-20 14:30:00'),
(93, 3, 19, 4, 'Protein cao', '2024-11-21 09:15:00'),
(94, 4, 19, 5, 'Cá bố mẹ khỏe mạnh', '2024-11-22 16:45:00'),
(95, 5, 19, 4, 'Chất lượng tốt', '2024-11-23 11:20:00'),

-- Sản phẩm 20
(96, 1, 20, 5, 'Chất tạo màu tự nhiên rất tốt', '2024-11-19 11:00:00'),
(97, 2, 20, 5, 'Cá tôm có màu đẹp tự nhiên', '2024-11-20 15:30:00'),
(98, 3, 20, 4, 'An toàn, không độc hại', '2024-11-21 10:15:00'),
(99, 4, 20, 5, 'Astaxanthin chất lượng', '2024-11-22 17:45:00'),
(100, 5, 20, 4, 'Hiệu quả cao', '2024-11-23 12:20:00'),

-- Sản phẩm 21
(101, 1, 21, 4, 'Tôm càng xanh ăn ngon', '2024-11-19 12:00:00'),
(102, 2, 21, 5, 'Viên chìm tốt cho tôm đáy', '2024-11-20 16:30:00'),
(103, 3, 21, 4, 'Giá phải chăng', '2024-11-21 11:15:00'),
(104, 4, 21, 5, 'Tôm lớn đều', '2024-11-22 18:45:00'),
(105, 5, 21, 4, 'Chất lượng ổn định', '2024-11-23 13:20:00'),

-- Sản phẩm 22
(106, 1, 22, 5, 'Cá quả giống ăn mạnh', '2024-11-19 13:00:00'),
(107, 2, 22, 4, 'Protein cao, tốt cho cá', '2024-11-20 17:30:00'),
(108, 3, 22, 5, 'Cá lớn nhanh', '2024-11-21 12:15:00'),
(109, 4, 22, 4, 'Sản phẩm tốt', '2024-11-22 19:45:00'),
(110, 5, 22, 5, 'Rất hài lòng', '2024-11-23 14:20:00'),

-- Sản phẩm 23
(111, 1, 23, 4, 'Enzyme tiêu hóa hiệu quả', '2024-11-19 14:00:00'),
(112, 2, 23, 5, 'Cá tôm tiêu hóa tốt hơn', '2024-11-20 18:30:00'),
(113, 3, 23, 4, 'Bổ sung enzyme cần thiết', '2024-11-21 13:15:00'),
(114, 4, 23, 5, 'Chất lượng đáng tin cậy', '2024-11-22 20:45:00'),
(115, 5, 23, 4, 'Giá hợp lý', '2024-11-23 15:20:00'),

-- Sản phẩm 24
(116, 1, 24, 5, 'Thức ăn xuất khẩu chất lượng cao', '2024-11-19 15:00:00'),
(117, 2, 24, 5, 'Đạt tiêu chuẩn ASC', '2024-11-20 19:30:00'),
(118, 3, 24, 4, 'Không kháng sinh, an toàn', '2024-11-21 14:15:00'),
(119, 4, 24, 5, 'Cá tra khỏe mạnh', '2024-11-22 21:45:00'),
(120, 5, 24, 5, 'Sản phẩm cao cấp', '2024-11-23 16:20:00'),

-- Sản phẩm 25
(121, 1, 25, 4, 'Cá rô phi công nghệ cao tốt', '2024-11-19 16:00:00'),
(122, 2, 25, 5, 'FCR thấp, tiết kiệm', '2024-11-20 20:30:00'),
(123, 3, 25, 4, 'Protein cao', '2024-11-21 15:15:00'),
(124, 4, 25, 5, 'Cá lớn nhanh', '2024-11-22 22:45:00'),
(125, 5, 25, 4, 'Chất lượng ổn định', '2024-11-23 17:20:00');

-- ================================================
-- HOÀN THÀNH DỮ LIỆU MẪU
-- ================================================
-- Tổng kết:
-- ✓ 3 Roles (Admin, User, Employee)
-- ✓ 3 Users (1 cho mỗi role)
-- ✓ 5 Customers (Mã 001-005)
-- ✓ 15 Employees (Mã 320-306)
-- ✓ 6 Categories
-- ✓ 10 Suppliers
-- ✓ 25 Products
-- ✓ 5 Orders
-- ✓ 13 Order Details
-- ✓ 5 Payments
-- ✓ 125 Feedback (5 đánh giá cho mỗi sản phẩm)
-- ✓ Không có dữ liệu cho Stock và Delivery (theo yêu cầu)
-- ✓ Không có dữ liệu cho Images (theo yêu cầu)
-- ================================================