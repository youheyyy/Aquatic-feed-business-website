import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { login, register } from '../store/authSlice';
import authApi from '../api/authApi';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

enum ViewMode {
    SIGN_IN = 'signin',
    SIGN_UP = 'signup',
    FORGOT_PASSWORD = 'forgot'
}

enum ForgotPasswordStep {
    EMAIL = 1,
    OTP = 2,
    NEW_PASSWORD = 3
}

const Login: React.FC = () => {
    const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.SIGN_IN);
    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [signupData, setSignupData] = useState({
        username: '',
        password: '',
        email: '',
        phone: '',
        fullName: '',
        address: '',
        city: ''
    });

    // Validation errors for signup form
    const [validationErrors, setValidationErrors] = useState({
        username: '',
        password: '',
        email: '',
        phone: '',
        fullName: ''
    });

    // Forgot password states
    const [forgotStep, setForgotStep] = useState<ForgotPasswordStep>(ForgotPasswordStep.EMAIL);
    const [forgotEmail, setForgotEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [countdown, setCountdown] = useState(0);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState<string>('');
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const cities = [
        'Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
        'An Giang', 'Bà Rịa - Vũng Tàu', 'Bắc Giang', 'Bắc Kạn', 'Bạc Liêu',
        'Bắc Ninh', 'Bến Tre', 'Bình Định', 'Bình Dương', 'Bình Phước',
        'Bình Thuận', 'Cà Mau', 'Cao Bằng', 'Đắk Lắk', 'Đắk Nông',
        'Điện Biên', 'Đồng Nai', 'Đồng Tháp', 'Gia Lai', 'Hà Giang',
        'Hà Nam', 'Hà Tĩnh', 'Hải Dương', 'Hậu Giang', 'Hòa Bình',
        'Hưng Yên', 'Khánh Hòa', 'Kiên Giang', 'Kon Tum', 'Lai Châu',
        'Lâm Đồng', 'Lạng Sơn', 'Lào Cai', 'Long An', 'Nam Định',
        'Nghệ An', 'Ninh Bình', 'Ninh Thuận', 'Phú Thọ', 'Phú Yên',
        'Quảng Bình', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Ninh', 'Quảng Trị',
        'Sóc Trăng', 'Sơn La', 'Tây Ninh', 'Thái Bình', 'Thái Nguyên',
        'Thanh Hóa', 'Thừa Thiên Huế', 'Tiền Giang', 'Trà Vinh', 'Tuyên Quang',
        'Vĩnh Long', 'Vĩnh Phúc', 'Yên Bái'
    ];

    const districts: { [key: string]: string[] } = {
        'Hà Nội': ['Ba Đình', 'Hoàn Kiếm', 'Tây Hồ', 'Long Biên', 'Cầu Giấy', 'Đống Đa', 'Hai Bà Trưng', 'Hoàng Mai', 'Thanh Xuân', 'Sóc Sơn', 'Đông Anh', 'Gia Lâm', 'Nam Từ Liêm', 'Bắc Từ Liêm', 'Hà Đông'],
        'Hồ Chí Minh': ['Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10', 'Quận 11', 'Quận 12', 'Bình Thạnh', 'Gò Vấp', 'Phú Nhuận', 'Tân Bình', 'Tân Phú', 'Thủ Đức', 'Bình Tân', 'Củ Chi', 'Hóc Môn', 'Nhà Bè'],
        'Đà Nẵng': ['Hải Châu', 'Thanh Khê', 'Sơn Trà', 'Ngũ Hành Sơn', 'Liên Chiểu', 'Cẩm Lệ', 'Hòa Vang', 'Hoàng Sa'],
        'Hải Phòng': ['Hồng Bàng', 'Ngô Quyền', 'Lê Chân', 'Hải An', 'Kiến An', 'Đồ Sơn', 'Dương Kinh', 'Thuỷ Nguyên', 'An Dương', 'An Lão', 'Kiến Thuỵ', 'Tiên Lãng', 'Vĩnh Bảo', 'Cát Hải', 'Bạch Long Vĩ'],
        'Cần Thơ': ['Ninh Kiều', 'Ô Môn', 'Bình Thuỷ', 'Cái Răng', 'Thốt Nốt', 'Vĩnh Thạnh', 'Cờ Đỏ', 'Phong Điền', 'Thới Lai'],
        'An Giang': ['Long Xuyên', 'Châu Đốc', 'An Phú', 'Tân Châu', 'Phú Tân', 'Châu Phú', 'Châu Thành', 'Chợ Mới', 'Thoại Sơn', 'Tri Tôn', 'Tịnh Biên'],
        'Bà Rịa - Vũng Tàu': ['Vũng Tàu', 'Bà Rịa', 'Châu Đức', 'Xuyên Mộc', 'Long Điền', 'Đất Đỏ', 'Tân Thành', 'Côn Đảo'],
        'Bắc Giang': ['Bắc Giang', 'Yên Thế', 'Tân Yên', 'Lạng Giang', 'Lục Nam', 'Lục Ngạn', 'Sơn Động', 'Yên Dũng', 'Việt Yên', 'Hiệp Hòa'],
        'Bắc Kạn': ['Bắc Kạn', 'Ba Bể', 'Bạch Thông', 'Chợ Đồn', 'Chợ Mới', 'Na Rì', 'Ngân Sơn', 'Pác Nặm'],
        'Bạc Liêu': ['Bạc Liêu', 'Hồng Dân', 'Phước Long', 'Vĩnh Lợi', 'Gia Rai', 'Đông Hải', 'Hòa Bình'],
        'Bắc Ninh': ['Bắc Ninh', 'Yên Phong', 'Quế Võ', 'Tiên Du', 'Từ Sơn', 'Gia Bình', 'Lương Tài'],
        'Bến Tre': ['Bến Tre', 'Châu Thành', 'Chợ Lách', 'Mỏ Cày Nam', 'Mỏ Cày Bắc', 'Giồng Trôm', 'Bình Đại', 'Ba Tri', 'Thạnh Phú'],
        'Bình Định': ['Quy Nhơn', 'An Lão', 'Hoài Ân', 'Hoài Nhơn', 'Phù Mỹ', 'Phù Cát', 'Tuy Phước', 'Vân Canh', 'Vĩnh Thạnh', 'Tây Sơn'],
        'Bình Dương': ['Thủ Dầu Một', 'Thuận An', 'Dĩ An', 'Tân Uyên', 'Bến Cát', 'Bàu Bàng', 'Bắc Tân Uyên', 'Phú Giáo', 'Dầu Tiếng'],
        'Bình Phước': ['Đồng Xoài', 'Phước Long', 'Bình Long', 'Chơn Thành', 'Đồng Phú', 'Hớn Quản', 'Lộc Ninh', 'Bù Đăng', 'Bù Đốp', 'Bù Gia Mập'],
        'Bình Thuận': ['Phan Thiết', 'La Gi', 'Tuy Phong', 'Bắc Bình', 'Hàm Thuận Bắc', 'Hàm Thuận Nam', 'Tánh Linh', 'Hàm Tân', 'Đức Linh', 'Phú Quý'],
        'Cà Mau': ['Cà Mau', 'Thới Bình', 'U Minh', 'Trần Văn Thời', 'Cái Nước', 'Đầm Dơi', 'Năm Căn', 'Ngọc Hiển', 'Phú Tân'],
        'Cao Bằng': ['Cao Bằng', 'Trùng Khánh', 'Hà Quảng', 'Bảo Lạc', 'Bảo Lâm', 'Nguyên Bình', 'Hòa An', 'Thạch An', 'Quảng Hòa'],
        'Đắk Lắk': ['Buôn Ma Thuột', 'Buôn Hồ', 'Ea H’leo', 'Ea Súp', 'Krông Búk', 'Krông Năng', 'Cư M’gar', 'Krông Pắc', 'Krông Ana', 'Lắk', 'M’Đrăk', 'Cư Kuin'],
        'Đắk Nông': ['Gia Nghĩa', 'Đắk R’lấp', 'Đắk Mil', 'Cư Jút', 'Đắk Song', 'Krông Nô', 'Đắk Glong', 'Tuy Đức'],
        'Điện Biên': ['Điện Biên Phủ', 'Mường Lay', 'Điện Biên', 'Điện Biên Đông', 'Mường Nhé', 'Tủa Chùa', 'Tuần Giáo', 'Mường Ảng', 'Nậm Pồ'],
        'Đồng Nai': ['Biên Hòa', 'Long Khánh', 'Tân Phú', 'Vĩnh Cửu', 'Định Quán', 'Trảng Bom', 'Thống Nhất', 'Cẩm Mỹ', 'Long Thành', 'Nhơn Trạch', 'Xuân Lộc'],
        'Đồng Tháp': ['Cao Lãnh', 'Sa Đéc', 'Hồng Ngự', 'Tân Hồng', 'Tam Nông', 'Tháp Mười', 'Thanh Bình', 'Cao Lãnh (H.)', 'Lấp Vò', 'Lai Vung', 'Châu Thành'],
        'Gia Lai': ['Pleiku', 'An Khê', 'Ayun Pa', 'Chư Păh', 'Chư Prông', 'Chư Sê', 'Đắk Đoa', 'Đắk Pơ', 'Ia Grai', 'Ia Pa', 'KBang', 'Kông Chro', 'Krông Pa', 'Mang Yang', 'Phú Thiện'],
        'Hà Giang': ['Hà Giang', 'Đồng Văn', 'Mèo Vạc', 'Yên Minh', 'Quản Bạ', 'Bắc Mê', 'Hoàng Su Phì', 'Xín Mần', 'Bắc Quang', 'Quang Bình'],
        'Hà Nam': ['Phủ Lý', 'Duy Tiên', 'Kim Bảng', 'Lý Nhân', 'Thanh Liêm', 'Bình Lục'],
        'Hà Tĩnh': ['Hà Tĩnh', 'Hồng Lĩnh', 'Kỳ Anh', 'Can Lộc', 'Cẩm Xuyên', 'D Đức Thọ', 'Hương Khê', 'Hương Sơn', 'Nghi Xuân', 'Thạch Hà', 'Vũ Quang'],
        'Hải Dương': ['Hải Dương', 'Chí Linh', 'Nam Sách', 'Kinh Môn', 'Kim Thành', 'Thanh Hà', 'Cẩm Giàng', 'Bình Giang', 'Gia Lộc', 'Tứ Kỳ', 'Thanh Miện', 'Ninh Giang'],
        'Hậu Giang': ['Vị Thanh', 'Ngã Bảy', 'Châu Thành', 'Châu Thành A', 'Phong Điền', 'Long Mỹ', 'Vị Thủy'],
        'Hòa Bình': ['Hòa Bình', 'Đà Bắc', 'Mai Châu', 'Lương Sơn', 'Kim Bôi', 'Lạc Sơn', 'Lạc Thủy', 'Tân Lạc', 'Yên Thủy', 'Cao Phong'],
        'Hưng Yên': ['Hưng Yên', 'Mỹ Hào', 'Khoái Châu', 'Kim Động', 'Ân Thi', 'Phù Cừ', 'Tiên Lữ', 'Văn Giang', 'Văn Lâm'],
        'Khánh Hòa': ['Nha Trang', 'Cam Ranh', 'Ninh Hòa', 'Khánh Vĩnh', 'Diên Khánh', 'Khánh Sơn', 'Cam Lâm', 'Trường Sa'],
        'Kiên Giang': ['Rạch Giá', 'Hà Tiên', 'Phú Quốc', 'Kiên Lương', 'Hòn Đất', 'Tân Hiệp', 'Châu Thành', 'Giồng Riềng', 'Gò Quao', 'An Biên', 'An Minh', 'Vĩnh Thuận', 'U Minh Thượng'],
        'Kon Tum': ['Kon Tum', 'Đắk Hà', 'Đắk Tô', 'Ngọc Hồi', 'Sa Thầy', 'Tu Mơ Rông', 'Kon Plông', 'Kon Rẫy', 'Ia H’Drai'],
        'Lai Châu': ['Lai Châu', 'Mường Tè', 'Sìn Hồ', 'Phong Thổ', 'Tam Đường', 'Tân Uyên', 'Nậm Nhùn'],
        'Lâm Đồng': ['Đà Lạt', 'Bảo Lộc', 'Đơn Dương', 'Đức Trọng', 'Di Linh', 'Lạc Dương', 'Lâm Hà', 'Bảo Lâm', 'Đạ Tẻh', 'Đạ Huoai', 'Cát Tiên'],
        'Lạng Sơn': ['Lạng Sơn', 'Bắc Sơn', 'Bình Gia', 'Cao Lộc', 'Chi Lăng', 'Đình Lập', 'Hữu Lũng', 'Lộc Bình', 'Tràng Định', 'Văn Lãng', 'Văn Quan'],
        'Lào Cai': ['Lào Cai', 'Sa Pa', 'Bảo Thắng', 'Bảo Yên', 'Mường Khương', 'Bắc Hà', 'Văn Bàn', 'Si Ma Cai'],
        'Long An': ['Tân An', 'Vĩnh Hưng', 'Mộc Hóa', 'Tân Thạnh', 'Thạnh Hóa', 'Đức Huệ', 'Đức Hòa', 'Bến Lức', 'Thủ Thừa', 'Tân Trụ', 'Cần Đước', 'Cần Giuộc', 'Châu Thành'],
        'Nam Định': ['Nam Định', 'Mỹ Lộc', 'Vụ Bản', 'Ý Yên', 'Nghĩa Hưng', 'Nam Trực', 'Trực Ninh', 'Xuân Trường', 'Giao Thủy', 'Hải Hậu'],
        'Nghệ An': ['Vinh', 'Cửa Lò', 'Thái Hòa', 'Anh Sơn', 'Con Cuông', 'Đô Lương', 'Diễn Châu', 'Hưng Nguyên', 'Kỳ Sơn', 'Nam Đàn', 'Nghi Lộc', 'Nghĩa Đàn', 'Quế Phong', 'Quỳ Châu', 'Quỳ Hợp', 'Quỳnh Lưu', 'Tân Kỳ', 'Thanh Chương', 'Tương Dương', 'Yên Thành'],
        'Ninh Bình': ['Ninh Bình', 'Tam Điệp', 'Gia Viễn', 'Hoa Lư', 'Kim Sơn', 'Nho Quan', 'Yên Khánh', 'Yên Mô'],
        'Ninh Thuận': ['Phan Rang - Tháp Chàm', 'Ninh Sơn', 'Ninh Hải', 'Ninh Phước', 'Thuận Bắc', 'Thuận Nam', 'Bác Ái'],
        'Phú Thọ': ['Việt Trì', 'Phú Thọ', 'Đoan Hùng', 'Hạ Hòa', 'Thanh Ba', 'Thanh Sơn', 'Thanh Thủy', 'Tân Sơn', 'Cẩm Khê', 'Lâm Thao', 'Phù Ninh', 'Yên Lập'],
        'Phú Yên': ['Tuy Hòa', 'Sông Cầu', 'Đồng Xuân', 'Tuy An', 'Sơn Hòa', 'Sông Hinh', 'Phú Hòa', 'Tây Hòa'],
        'Quảng Bình': ['Đồng Hới', 'Ba Đồn', 'Bố Trạch', 'Quảng Ninh', 'Quảng Trạch', 'Tuyên Hóa', 'Minh Hóa', 'Lệ Thủy'],
        'Quảng Nam': ['Tam Kỳ', 'Hội An', 'Núi Thành', 'Duy Xuyên', 'Điện Bàn', 'Thăng Bình', 'Tiên Phước', 'Hiệp Đức', 'Phước Sơn', 'Nam Trà My', 'Bắc Trà My', 'Nông Sơn', 'Đông Giang', 'Tây Giang', 'Phú Ninh'],
        'Quảng Ngãi': ['Quảng Ngãi', 'Đức Phổ', 'Bình Sơn', 'Sơn Tịnh', 'Tư Nghĩa', 'Mộ Đức', 'Nghĩa Hành', 'Trà Bồng', 'Tây Trà', 'Minh Long', 'Sơn Hà', 'Sơn Tây', 'Ba Tơ', 'Lý Sơn'],
        'Quảng Ninh': ['Hạ Long', 'Cẩm Phả', 'Uông Bí', 'Móng Cái', 'Đầm Hà', 'Hải Hà', 'Tiên Yên', 'Đông Triều', 'Quảng Yên', 'Ba Chẽ', 'Bình Liêu', 'Cô Tô', 'Vân Đồn'],
        'Quảng Trị': ['Đông Hà', 'Quảng Trị', 'Cam Lộ', 'Triệu Phong', 'Hải Lăng', 'Vĩnh Linh', 'Gio Linh', 'Hướng Hóa', 'Đakrông'],
        'Sóc Trăng': ['Sóc Trăng', 'Châu Thành', 'Kế Sách', 'Long Phú', 'Mỹ Tú', 'Mỹ Xuyên', 'Thạnh Trị', 'Cù Lao Dung', 'Trần Đề', 'Ngã Năm', 'Vĩnh Châu'],
        'Sơn La': ['Sơn La', 'Bắc Yên', 'Mai Sơn', 'Mộc Châu', 'Mường La', 'Phù Yên', 'Quỳnh Nhai', 'Sông Mã', 'Sốp Cộp', 'Thuận Châu', 'Vân Hồ', 'Yên Châu'],
        'Tây Ninh': ['Tây Ninh', 'Hòa Thành', 'Gò Dầu', 'Bến Cầu', 'Dương Minh Châu', 'Châu Thành', 'Tân Biên', 'Tân Châu', 'Trảng Bàng'],
        'Thái Bình': ['Thái Bình', 'Đông Hưng', 'Hưng Hà', 'Kiến Xương', 'Quỳnh Phụ', 'Thái Thụy', 'Tiền Hải', 'Vũ Thư'],
        'Thái Nguyên': ['Thái Nguyên', 'Sông Công', 'Định Hóa', 'Đồng Hỷ', 'Đại Từ', 'Phổ Yên', 'Phú Bình', 'Phú Lương', 'Võ Nhai'],
        'Thanh Hóa': ['Thanh Hóa', 'Bỉm Sơn', 'Sầm Sơn', 'Nghi Sơn', 'Bá Thước', 'Cẩm Thủy', 'Đông Sơn', 'Hà Trung', 'Hậu Lộc', 'Hoằng Hóa', 'Lang Chánh', 'Mường Lát', 'Nga Sơn', 'Ngọc Lặc', 'Như Thanh', 'Như Xuân', 'Nông Cống', 'Quan Hóa', 'Quan Sơn', 'Quảng Xương', 'Thạch Thành', 'Thiệu Hóa', 'Thọ Xuân', 'Thường Xuân', 'Triệu Sơn', 'Vĩnh Lộc', 'Yên Định'],
        'Thừa Thiên Huế': ['Huế', 'A Lưới', 'Nam Đông', 'Phong Điền', 'Phú Lộc', 'Phú Vang', 'Quảng Điền', 'Hương Thủy', 'Hương Trà'],
        'Tiền Giang': ['Mỹ Tho', 'Gò Công', 'Cai Lậy', 'Cái Bè', 'Châu Thành', 'Chợ Gạo', 'Gò Công Đông', 'Gò Công Tây', 'Tân Phú Đông', 'Tân Phước'],
        'Trà Vinh': ['Trà Vinh', 'Càng Long', 'Cầu Kè', 'Cầu Ngang', 'Châu Thành', 'Duyên Hải', 'Tiểu Cần', 'Trà Cú'],
        'Tuyên Quang': ['Tuyên Quang', 'Chiêm Hóa', 'Hàm Yên', 'Lâm Bình', 'Na Hang', 'Sơn Dương', 'Yên Sơn'],
        'Vĩnh Long': ['Vĩnh Long', 'Bình Minh', 'Bình Tân', 'Long Hồ', 'Mang Thít', 'Tam Bình', 'Trà Ôn', 'Vũng Liêm'],
        'Vĩnh Phúc': ['Vĩnh Yên', 'Phúc Yên', 'Bình Xuyên', 'Lập Thạch', 'Sông Lô', 'Tam Dương', 'Tam Đảo', 'Vĩnh Tường', 'Yên Lạc'],
        'Yên Bái': ['Yên Bái', 'Nghĩa Lộ', 'Lục Yên', 'Mù Cang Chải', 'Trạm Tấu', 'Trấn Yên', 'Văn Chấn', 'Văn Yên', 'Yên Bình']
    };

    // Countdown timer for OTP
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    // Reset forgot password form when switching views
    useEffect(() => {
        if (viewMode !== ViewMode.FORGOT_PASSWORD) {
            setForgotStep(ForgotPasswordStep.EMAIL);
            setForgotEmail('');
            setOtp('');
            setNewPassword('');
            setConfirmPassword('');
            setCountdown(0);
        }
        setError('');
    }, [viewMode]);

    // Validation functions
    const validateUsername = (username: string): string => {
        if (!username) return 'Tên đăng nhập không được để trống';
        if (username.length < 3) return 'Tên đăng nhập phải có ít nhất 3 ký tự';
        if (username.length > 20) return 'Tên đăng nhập không được quá 20 ký tự';
        if (!/^[a-zA-Z0-9_]+$/.test(username)) return 'Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới';
        return '';
    };

    const validateEmail = (email: string): string => {
        if (!email) return 'Email không được để trống';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) return 'Email không hợp lệ';
        return '';
    };

    const validatePhone = (phone: string): string => {
        if (!phone) return '';
        if (!/^[0-9]{10,11}$/.test(phone)) return 'Số điện thoại phải có 10-11 chữ số';
        return '';
    };

    const validateFullName = (fullName: string): string => {
        if (!fullName) return '';
        if (fullName.length < 2) return 'Họ tên phải có ít nhất 2 ký tự';
        return '';
    };

    const validatePassword = (password: string): string => {
        if (!password) return 'Mật khẩu không được để trống';
        if (password.length < 8) return 'Mật khẩu phải có ít nhất 8 ký tự';

        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumber = /[0-9]/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        if (!hasUpperCase) return 'Mật khẩu phải có ít nhất 1 chữ hoa';
        if (!hasLowerCase) return 'Mật khẩu phải có ít nhất 1 chữ thường';
        if (!hasNumber) return 'Mật khẩu phải có ít nhất 1 chữ số';
        if (!hasSpecialChar) return 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt (!@#$%^&*...)';

        return '';
    };

    // Handle field blur (when user finishes typing)
    const handleFieldBlur = (field: string, value: string) => {
        let error = '';
        switch (field) {
            case 'username':
                error = validateUsername(value);
                break;
            case 'email':
                error = validateEmail(value);
                break;
            case 'phone':
                error = validatePhone(value);
                break;
            case 'fullName':
                error = validateFullName(value);
                break;
            case 'password':
                error = validatePassword(value);
                break;
        }
        setValidationErrors(prev => ({ ...prev, [field]: error }));
    };

    const handleSignUpToggle = () => {
        setViewMode(ViewMode.SIGN_UP);
    };

    const handleSignInToggle = () => {
        setViewMode(ViewMode.SIGN_IN);
    };

    const handleForgotPasswordToggle = () => {
        setViewMode(ViewMode.FORGOT_PASSWORD);
    };

    const handleSignInSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        try {
            const result = await dispatch(login({
                username: loginData.username,
                password: loginData.password
            })).unwrap();

            if (result.user.roleId === 1) {
                navigate('/admin');
            } else {
                navigate('/home');
            }
        } catch (err: any) {
            setError(err || 'Đăng nhập thất bại');
        }
    };

    const handleSignUpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        // Validate all fields before submission
        const errors = {
            username: validateUsername(signupData.username),
            email: validateEmail(signupData.email),
            phone: validatePhone(signupData.phone),
            fullName: validateFullName(signupData.fullName),
            password: validatePassword(signupData.password)
        };

        setValidationErrors(errors);

        // Check if there are any errors
        if (Object.values(errors).some(error => error !== '')) {
            setError('Vui lòng kiểm tra lại thông tin đăng ký');
            return;
        }

        try {
            await dispatch(register(signupData)).unwrap();
            setViewMode(ViewMode.SIGN_IN);
            setSignupData({
                username: '',
                password: '',
                email: '',
                phone: '',
                fullName: '',
                address: '',
                city: ''
            });
            setValidationErrors({
                username: '',
                password: '',
                email: '',
                phone: '',
                fullName: ''
            });
            MySwal.fire({
                icon: 'success',
                title: 'Đăng ký thành công!',
                text: 'Vui lòng đăng nhập để tiếp tục',
                confirmButtonColor: '#10b981'
            });
        } catch (err: any) {
            setError(err || 'Đăng ký thất bại');
        }
    };

    // Forgot Password Handlers
    const handleRequestOTP = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await authApi.requestPasswordReset(forgotEmail);

            if (response.success) {
                MySwal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Mã OTP đã được gửi đến email của bạn',
                    timer: 2000,
                    showConfirmButton: false
                });

                setForgotStep(ForgotPasswordStep.OTP);
                setCountdown(600);
            }
        } catch (error: any) {
            setError(error.response?.data?.message || 'Không thể gửi mã OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await authApi.verifyOTP(forgotEmail, otp);

            if (response.success) {
                MySwal.fire({
                    icon: 'success',
                    title: 'Xác thực thành công!',
                    text: 'Vui lòng nhập mật khẩu mới',
                    timer: 1500,
                    showConfirmButton: false
                });

                setForgotStep(ForgotPasswordStep.NEW_PASSWORD);
            }
        } catch (error: any) {
            setError(error.response?.data?.message || 'Mã OTP không hợp lệ');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            setError('Mật khẩu xác nhận không khớp');
            return;
        }

        if (newPassword.length < 6) {
            setError('Mật khẩu phải có ít nhất 6 ký tự');
            return;
        }

        setLoading(true);

        try {
            const response = await authApi.resetPassword(forgotEmail, otp, newPassword);

            if (response.success) {
                await MySwal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Mật khẩu đã được đặt lại. Vui lòng đăng nhập.',
                    confirmButtonColor: '#10b981'
                });

                setViewMode(ViewMode.SIGN_IN);
            }
        } catch (error: any) {
            setError(error.response?.data?.message || 'Không thể đặt lại mật khẩu');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        setLoading(true);
        try {
            await authApi.requestPasswordReset(forgotEmail);
            MySwal.fire({
                icon: 'success',
                title: 'Đã gửi lại!',
                text: 'Mã OTP mới đã được gửi',
                timer: 2000,
                showConfirmButton: false
            });
            setCountdown(600);
        } catch (error: any) {
            setError('Không thể gửi lại mã OTP');
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const isSignUp = viewMode === ViewMode.SIGN_UP;
    const isForgotPassword = viewMode === ViewMode.FORGOT_PASSWORD;

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
            <div
                className={`relative w-full max-w-4xl min-h-[720px] bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-700 ${isSignUp ? 'right-panel-active' : ''
                    }`}
            >
                {/* Sign In Form */}
                <div
                    className={`absolute top-0 left-0 h-full w-1/2 transition-all duration-700 ease-in-out ${isSignUp || isForgotPassword ? 'translate-x-full opacity-0 z-[1]' : 'translate-x-0 z-[2]'
                        }`}
                >
                    <form
                        onSubmit={handleSignInSubmit}
                        className="bg-white flex flex-col items-center justify-center px-12 h-full text-center"
                    >
                        <h1 className="font-bold text-3xl mb-0">Đăng nhập</h1>

                        <div className="flex gap-3 my-5">
                            <a href="#" className="inline-flex items-center justify-center w-10 h-10 border border-gray-300 rounded-full hover:border-gray-400 transition-colors">
                                <i className="bx bxl-facebook-circle text-xl"></i>
                            </a>
                            <a href="#" className="inline-flex items-center justify-center w-10 h-10 border border-gray-300 rounded-full hover:border-gray-400 transition-colors">
                                <i className="bx bxl-discord-alt text-xl"></i>
                            </a>
                            <a href="#" className="inline-flex items-center justify-center w-10 h-10 border border-gray-300 rounded-full hover:border-gray-400 transition-colors">
                                <i className="bx bxl-tiktok text-xl"></i>
                            </a>
                        </div>

                        <p className="text-sm font-light leading-5 tracking-wide my-4">hoặc sử dụng tài khoản của bạn</p>

                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 w-full" role="alert">
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}

                        <input
                            type="text"
                            name="username"
                            placeholder="Tên đăng nhập"
                            value={loginData.username}
                            onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                            className="bg-gray-200 px-3 py-4 my-2 w-full rounded-md border-none outline-none"
                            required
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Mật khẩu"
                            value={loginData.password}
                            onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                            className="bg-gray-200 px-3 py-4 my-2 w-full rounded-md border-none outline-none"
                            required
                        />
                        <button
                            type="button"
                            onClick={handleForgotPasswordToggle}
                            className="text-gray-700 text-sm no-underline my-4 hover:text-gray-900 bg-transparent border-none cursor-pointer"
                        >
                            Quên mật khẩu?
                        </button>
                        <button
                            type="submit"
                            className="text-white bg-[#10b981] text-xs font-bold py-3 px-14 my-5 rounded-full border border-transparent outline-none cursor-pointer tracking-wider uppercase transition-transform duration-100 hover:scale-95 active:scale-90 hover:bg-[#059669]"
                        >
                            Đăng nhập
                        </button>
                    </form>
                </div>

                {/* Sign Up Form */}
                <div
                    className={`absolute top-0 left-0 h-full w-1/2 transition-all duration-700 ease-in-out ${isSignUp && !isForgotPassword ? 'translate-x-full opacity-100 z-[5]' : 'translate-x-0 opacity-0 z-[1]'
                        }`}
                >
                    <form
                        onSubmit={handleSignUpSubmit}
                        className="bg-white flex flex-col items-center justify-start px-12 py-8 h-full text-center overflow-y-auto"
                    >
                        <h1 className="font-bold text-3xl mb-2">Đăng ký</h1>

                        <div className="flex gap-3 my-3">
                            <a href="#" className="inline-flex items-center justify-center w-10 h-10 border border-gray-300 rounded-full hover:border-gray-400 transition-colors">
                                <i className="bx bxl-facebook-circle text-xl"></i>
                            </a>
                            <a href="#" className="inline-flex items-center justify-center w-10 h-10 border border-gray-300 rounded-full hover:border-gray-400 transition-colors">
                                <i className="bx bxl-discord-alt text-xl"></i>
                            </a>
                            <a href="#" className="inline-flex items-center justify-center w-10 h-10 border border-gray-300 rounded-full hover:border-gray-400 transition-colors">
                                <i className="bx bxl-tiktok text-xl"></i>
                            </a>
                        </div>

                        <p className="text-sm font-light leading-5 tracking-wide my-2">hoặc sử dụng email để đăng ký</p>

                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-2 w-full" role="alert">
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}

                        <div className="w-full">
                            <input
                                type="text"
                                name="username"
                                placeholder="Tên đăng nhập"
                                value={signupData.username}
                                onChange={(e) => setSignupData({ ...signupData, username: e.target.value })}
                                onBlur={(e) => handleFieldBlur('username', e.target.value)}
                                className={`bg-gray-200 px-3 py-3 my-1.5 w-full rounded-md border-none outline-none text-sm ${validationErrors.username ? 'border-2 border-red-500' : ''}`}
                                required
                            />
                            {validationErrors.username && (
                                <p className="text-red-500 text-xs mt-0.5 mb-1 text-left">{validationErrors.username}</p>
                            )}
                        </div>

                        <div className="w-full">
                            <input
                                type="text"
                                name="fullName"
                                placeholder="Họ và tên"
                                value={signupData.fullName}
                                onChange={(e) => setSignupData({ ...signupData, fullName: e.target.value })}
                                onBlur={(e) => handleFieldBlur('fullName', e.target.value)}
                                className={`bg-gray-200 px-3 py-3 my-1.5 w-full rounded-md border-none outline-none text-sm ${validationErrors.fullName ? 'border-2 border-red-500' : ''}`}
                            />
                            {validationErrors.fullName && (
                                <p className="text-red-500 text-xs mt-0.5 mb-1 text-left">{validationErrors.fullName}</p>
                            )}
                        </div>

                        <div className="w-full">
                            <input
                                type="email"
                                name="email"
                                placeholder="Email"
                                value={signupData.email}
                                onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                                onBlur={(e) => handleFieldBlur('email', e.target.value)}
                                className={`bg-gray-200 px-3 py-3 my-1.5 w-full rounded-md border-none outline-none text-sm ${validationErrors.email ? 'border-2 border-red-500' : ''}`}
                                required
                            />
                            {validationErrors.email && (
                                <p className="text-red-500 text-xs mt-0.5 mb-1 text-left">{validationErrors.email}</p>
                            )}
                        </div>

                        <div className="w-full">
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Số điện thoại"
                                value={signupData.phone}
                                onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                                onBlur={(e) => handleFieldBlur('phone', e.target.value)}
                                className={`bg-gray-200 px-3 py-3 my-1.5 w-full rounded-md border-none outline-none text-sm ${validationErrors.phone ? 'border-2 border-red-500' : ''}`}
                            />
                            {validationErrors.phone && (
                                <p className="text-red-500 text-xs mt-0.5 mb-1 text-left">{validationErrors.phone}</p>
                            )}
                        </div>

                        <select name="city" value={signupData.city} onChange={(e) => setSignupData({ ...signupData, city: e.target.value, address: '' })} className="bg-gray-200 px-3 py-3 my-1.5 w-full rounded-md border-none outline-none text-sm" required>
                            <option value="">Chọn Tỉnh/Thành phố</option>
                            {cities.map((city) => (
                                <option key={city} value={city}>{city}</option>
                            ))}
                        </select>
                        <select name="address" value={signupData.address} onChange={(e) => setSignupData({ ...signupData, address: e.target.value })} className="bg-gray-200 px-3 py-3 my-1.5 w-full rounded-md border-none outline-none text-sm" disabled={!signupData.city} required>
                            <option value="">Chọn Quận/Huyện</option>
                            {signupData.city && districts[signupData.city] ? (
                                districts[signupData.city].map((district) => (
                                    <option key={district} value={district}>{district}</option>
                                ))
                            ) : (
                                <option value="other">Khác</option>
                            )}
                        </select>

                        <div className="w-full">
                            <input
                                type="password"
                                name="password"
                                placeholder="Mật khẩu (chữ hoa, chữ thường, số, ký tự đặc biệt)"
                                value={signupData.password}
                                onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                                onBlur={(e) => handleFieldBlur('password', e.target.value)}
                                className={`bg-gray-200 px-3 py-3 my-1.5 w-full rounded-md border-none outline-none text-sm ${validationErrors.password ? 'border-2 border-red-500' : ''}`}
                                required
                            />
                            {validationErrors.password && (
                                <p className="text-red-500 text-xs mt-0.5 mb-1 text-left">{validationErrors.password}</p>
                            )}
                            {signupData.password && !validationErrors.password && (
                                <p className="text-green-600 text-xs mt-0.5 mb-1 text-left">✓ Mật khẩu hợp lệ</p>
                            )}
                        </div>
                        <button type="submit" className="text-white bg-[#10b981] text-xs font-bold py-3 px-14 my-3 rounded-full border border-transparent outline-none cursor-pointer tracking-wider uppercase transition-transform duration-100 hover:scale-95 active:scale-90 hover:bg-[#059669]">
                            Đăng ký
                        </button>
                    </form>
                </div>

                {/* Forgot Password Form */}
                <div
                    className={`absolute top-0 left-0 h-full w-1/2 transition-all duration-700 ease-in-out ${isForgotPassword ? 'translate-x-full opacity-100 z-[5]' : 'translate-x-0 opacity-0 z-[1]'
                        }`}
                >
                    <div className="bg-white flex flex-col items-center justify-center px-12 h-full text-center">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-[#10b981] rounded-full mb-3">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                            </svg>
                        </div>
                        <h1 className="font-bold text-3xl mb-2">Quên Mật Khẩu</h1>
                        <p className="text-sm font-light leading-5 tracking-wide mb-4">
                            {forgotStep === ForgotPasswordStep.EMAIL && 'Nhập email để nhận mã OTP'}
                            {forgotStep === ForgotPasswordStep.OTP && 'Nhập mã OTP đã gửi đến email'}
                            {forgotStep === ForgotPasswordStep.NEW_PASSWORD && 'Đặt mật khẩu mới'}
                        </p>

                        {/* Step indicators */}
                        <div className="flex justify-center mb-5">
                            <div className="flex items-center space-x-2">
                                {[1, 2, 3].map((s) => (
                                    <React.Fragment key={s}>
                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${forgotStep >= s ? 'bg-[#10b981] text-white' : 'bg-gray-200 text-gray-400'}`}>
                                            {s}
                                        </div>
                                        {s < 3 && <div className={`w-10 h-1 transition-all ${forgotStep > s ? 'bg-[#10b981]' : 'bg-gray-200'}`} />}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 w-full" role="alert">
                                <span className="block sm:inline text-sm">{error}</span>
                            </div>
                        )}

                        {/* Step 1: Email */}
                        {forgotStep === ForgotPasswordStep.EMAIL && (
                            <form onSubmit={handleRequestOTP} className="w-full">
                                <input
                                    type="email"
                                    value={forgotEmail}
                                    onChange={(e) => setForgotEmail(e.target.value)}
                                    className="bg-gray-200 px-3 py-4 my-2 w-full rounded-md border-none outline-none"
                                    placeholder="your-email@example.com"
                                    required
                                    disabled={loading}
                                />
                                <button type="submit" disabled={loading} className="text-white bg-[#10b981] text-xs font-bold py-3 px-14 my-5 rounded-full border border-transparent outline-none cursor-pointer tracking-wider uppercase transition-transform duration-100 hover:scale-95 active:scale-90 disabled:opacity-50 hover:bg-[#059669]">
                                    {loading ? 'Đang gửi...' : 'Gửi mã OTP'}
                                </button>
                                <button type="button" onClick={handleSignInToggle} className="text-gray-700 text-sm no-underline hover:text-gray-900 bg-transparent border-none cursor-pointer block mx-auto">
                                    ← Quay lại đăng nhập
                                </button>
                            </form>
                        )}

                        {/* Step 2: OTP */}
                        {forgotStep === ForgotPasswordStep.OTP && (
                            <form onSubmit={handleVerifyOTP} className="w-full">
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    className="bg-gray-200 px-3 py-4 my-2 w-full rounded-md border-none outline-none text-center text-2xl tracking-widest font-bold"
                                    placeholder="000000"
                                    maxLength={6}
                                    required
                                    disabled={loading}
                                />
                                {countdown > 0 && (
                                    <p className="text-xs text-gray-600 mb-2">
                                        Hết hạn sau: <span className="font-semibold text-[#10b981]">{formatTime(countdown)}</span>
                                    </p>
                                )}
                                <button type="submit" disabled={loading || otp.length !== 6} className="text-white bg-[#10b981] text-xs font-bold py-3 px-14 my-3 rounded-full border border-transparent outline-none cursor-pointer tracking-wider uppercase transition-transform duration-100 hover:scale-95 active:scale-90 disabled:opacity-50 hover:bg-[#059669]">
                                    {loading ? 'Đang xác thực...' : 'Xác thực OTP'}
                                </button>
                                <button type="button" onClick={handleResendOTP} disabled={loading || countdown > 540} className="text-[#10b981] text-sm font-semibold hover:text-[#059669] bg-transparent border-none cursor-pointer block mx-auto disabled:opacity-50">
                                    Gửi lại mã OTP
                                </button>
                            </form>
                        )}

                        {/* Step 3: New Password */}
                        {forgotStep === ForgotPasswordStep.NEW_PASSWORD && (
                            <form onSubmit={handleResetPassword} className="w-full">
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="bg-gray-200 px-3 py-4 my-2 w-full rounded-md border-none outline-none"
                                    placeholder="Mật khẩu mới (ít nhất 6 ký tự)"
                                    required
                                    disabled={loading}
                                />
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="bg-gray-200 px-3 py-4 my-2 w-full rounded-md border-none outline-none"
                                    placeholder="Xác nhận mật khẩu"
                                    required
                                    disabled={loading}
                                />
                                <button type="submit" disabled={loading} className="text-white bg-[#10b981] text-xs font-bold py-3 px-14 my-5 rounded-full border border-transparent outline-none cursor-pointer tracking-wider uppercase transition-transform duration-100 hover:scale-95 active:scale-90 disabled:opacity-50 hover:bg-[#059669]">
                                    {loading ? 'Đang đặt lại...' : 'Đặt lại mật khẩu'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* Overlay Container */}
                <div
                    className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-700 ease-in-out z-[100] ${isSignUp || isForgotPassword ? '-translate-x-full' : 'translate-x-0'
                        }`}
                >
                    <div
                        className={`relative -left-full h-full w-[200%] bg-[#10b981] text-white transition-transform duration-700 ${isSignUp || isForgotPassword ? 'translate-x-1/2' : 'translate-x-0'
                            }`}
                    >
                        {/* Overlay Left */}
                        <div
                            className={`absolute top-0 flex flex-col items-center justify-center px-10 text-center h-full w-1/2 transition-transform duration-700 ${isSignUp || isForgotPassword ? 'translate-x-0' : '-translate-x-[20%]'
                                }`}
                        >
                            <h1 className="font-bold text-3xl mb-0">Chào mừng trở lại</h1>
                            <p className="text-sm font-light leading-5 tracking-wide my-5">
                                Để kết nối với chúng tôi, vui lòng đăng nhập bằng thông tin cá nhân của bạn
                            </p>
                            <button
                                type="button"
                                onClick={handleSignInToggle}
                                className="bg-transparent border-2 border-white text-white text-xs font-bold py-3 px-14 my-5 rounded-full outline-none cursor-pointer tracking-wider uppercase transition-transform duration-100 hover:scale-95 active:scale-90"
                            >
                                Đăng nhập
                            </button>
                        </div>

                        {/* Overlay Right */}
                        <div
                            className={`absolute top-0 right-0 flex flex-col items-center justify-center px-10 text-center h-full w-1/2 transition-transform duration-700 ${isSignUp || isForgotPassword ? 'translate-x-[20%]' : 'translate-x-0'
                                }`}
                        >
                            <h1 className="font-bold text-3xl mb-0">Xin chào bạn!</h1>
                            <p className="text-sm font-light leading-5 tracking-wide my-5">
                                Nhập thông tin cá nhân và bắt đầu hành trình cùng chúng tôi
                            </p>
                            <button
                                type="button"
                                onClick={handleSignUpToggle}
                                className="bg-transparent border-2 border-white text-white text-xs font-bold py-3 px-14 my-5 rounded-full outline-none cursor-pointer tracking-wider uppercase transition-transform duration-100 hover:scale-95 active:scale-90"
                            >
                                Đăng ký
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
