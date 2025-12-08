import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const ContactPage: React.FC = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = () => {
        if (!formData.fullName || !formData.email || !formData.subject || !formData.message) {
            alert('Vui lòng điền đầy đủ thông tin bắt buộc!');
            return;
        }
        console.log('Form submitted:', formData);
        alert('Yêu cầu của bạn đã được gửi!');
        setFormData({
            fullName: '',
            email: '',
            phone: '',
            subject: '',
            message: ''
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <main className="flex-grow">
                <div className="container mx-auto px-4 py-16 sm:py-24">
                    {/* Page Heading */}
                    <div className="mb-16 text-center">
                        <div className="flex flex-col gap-3">
                            <h1 className="text-4xl font-black leading-tight tracking-tight md:text-5xl text-gray-900">
                                Liên hệ với chúng tôi
                            </h1>
                            <p className="text-green-700 text-base font-normal leading-normal max-w-2xl mx-auto">
                                Chúng tôi luôn sẵn sàng lắng nghe và giải đáp mọi thắc mắc của bạn về sản phẩm và dịch vụ.
                                Đừng ngần ngại kết nối với AquaFeed!
                            </p>
                        </div>
                    </div>

                    {/* Two-column layout */}
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
                        {/* Left Column: Contact Info & Map */}
                        <div className="flex flex-col gap-10" data-aos="fade-left">
                            <div className="space-y-6">
                                {/* Address */}
                                <div className="flex items-start gap-4">
                                    <div className="flex items-center justify-center rounded-lg bg-green-100 shrink-0 w-12 h-12 text-green-600">
                                        <MapPin size={24} />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className="text-base font-bold leading-normal text-gray-900">Địa chỉ</p>
                                        <p className="text-green-700 text-sm font-normal leading-normal">
                                            123 Đường ABC, Phường XYZ, Quận 1, Thành phố Hồ Chí Minh
                                        </p>
                                    </div>
                                </div>

                                {/* Phone */}
                                <div className="flex items-start gap-4">
                                    <div className="flex items-center justify-center rounded-lg bg-green-100 shrink-0 w-12 h-12 text-green-600">
                                        <Phone size={24} />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className="text-base font-bold leading-normal text-gray-900">Điện thoại</p>
                                        <p className="text-green-700 text-sm font-normal leading-normal">
                                            Phòng kinh doanh: 0912 345 678<br />
                                            Hỗ trợ kỹ thuật: 0987 654 321
                                        </p>
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex items-start gap-4">
                                    <div className="flex items-center justify-center rounded-lg bg-green-100 shrink-0 w-12 h-12 text-green-600">
                                        <Mail size={24} />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className="text-base font-bold leading-normal text-gray-900">Email</p>
                                        <p className="text-green-700 text-sm font-normal leading-normal">
                                            info@aquafeed.com.vn
                                        </p>
                                    </div>
                                </div>

                                {/* Working Hours */}
                                <div className="flex items-start gap-4">
                                    <div className="flex items-center justify-center rounded-lg bg-green-100 shrink-0 w-12 h-12 text-green-600">
                                        <Clock size={24} />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className="text-base font-bold leading-normal text-gray-900">Giờ làm việc</p>
                                        <p className="text-green-700 text-sm font-normal leading-normal">
                                            Thứ 2 - Thứ 6: 8:00 - 17:00<br />
                                            Thứ 7: 8:00 - 12:00
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Map */}
                            <div className="aspect-video w-full overflow-hidden rounded-xl border border-gray-200" data-aos="zoom-in">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.447936136283!2d106.69533031533722!3d10.77698229232077!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f360523a63f%3A0x2a9a5a1f0a2e3b!2sNotre%20Dame%20Cathedral%20of%20Saigon!5e0!3m2!1sen!2s!4v1678886488730!5m2!1sen!2s"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                />
                            </div>
                        </div>

                        {/* Right Column: Contact Form */}
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200" data-aos="fade-right">
                            <h2 className="text-2xl font-bold mb-1 text-gray-900">Gửi yêu cầu cho chúng tôi</h2>
                            <p className="text-green-700 mb-6">Điền thông tin vào biểu mẫu bên dưới.</p>

                            <div className="space-y-6">
                                <div>
                                    <label htmlFor="fullName" className="block text-sm font-medium leading-6 mb-2 text-gray-900">
                                        Họ và tên
                                    </label>
                                    <input
                                        type="text"
                                        id="fullName"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Nguyễn Văn A"
                                        className="block w-full rounded-lg border-0 py-2.5 px-3 bg-gray-50 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-500 placeholder:text-gray-400 text-sm text-gray-900"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium leading-6 mb-2 text-gray-900">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        className="block w-full rounded-lg border-0 py-2.5 px-3 bg-gray-50 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-500 placeholder:text-gray-400 text-sm text-gray-900"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="phone" className="block text-sm font-medium leading-6 mb-2 text-gray-900">
                                        Số điện thoại
                                    </label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="0912345678"
                                        className="block w-full rounded-lg border-0 py-2.5 px-3 bg-gray-50 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-500 placeholder:text-gray-400 text-sm text-gray-900"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="subject" className="block text-sm font-medium leading-6 mb-2 text-gray-900">
                                        Tiêu đề
                                    </label>
                                    <input
                                        type="text"
                                        id="subject"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        placeholder="V/v tư vấn sản phẩm..."
                                        className="block w-full rounded-lg border-0 py-2.5 px-3 bg-gray-50 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-500 placeholder:text-gray-400 text-sm text-gray-900"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="message" className="block text-sm font-medium leading-6 mb-2 text-gray-900">
                                        Nội dung tin nhắn
                                    </label>
                                    <textarea
                                        id="message"
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        rows={4}
                                        placeholder="Nội dung chi tiết câu hỏi của bạn..."
                                        className="block w-full rounded-lg border-0 py-2.5 px-3 bg-gray-50 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-500 placeholder:text-gray-400 text-sm text-gray-900"
                                    />
                                </div>

                                <div>
                                    <button
                                        onClick={handleSubmit}
                                        className="w-full flex justify-center py-3 px-4 rounded-lg bg-green-500 text-gray-900 text-sm font-bold shadow-sm hover:bg-green-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-500 transition-colors"
                                    >
                                        Gửi yêu cầu
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ContactPage;