import React, { useState, useEffect } from 'react';
import authApi from '../api/authApi';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

interface ForgotPasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
}

enum Step {
    EMAIL = 1,
    OTP = 2,
    NEW_PASSWORD = 3
}

const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({ isOpen, onClose }) => {
    const [step, setStep] = useState<Step>(Step.EMAIL);
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);

    // Countdown timer for OTP expiration
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    // Reset form when modal closes
    useEffect(() => {
        if (!isOpen) {
            setStep(Step.EMAIL);
            setEmail('');
            setOtp('');
            setNewPassword('');
            setConfirmPassword('');
            setCountdown(0);
        }
    }, [isOpen]);

    const handleRequestOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await authApi.requestPasswordReset(email);

            if (response.success) {
                MySwal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Mã OTP đã được gửi đến email của bạn',
                    timer: 2000,
                    showConfirmButton: false
                });

                setStep(Step.OTP);
                setCountdown(600); // 10 minutes
            }
        } catch (error: any) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: error.response?.data?.message || 'Không thể gửi mã OTP. Vui lòng thử lại.',
                confirmButtonColor: '#ef4444'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await authApi.verifyOTP(email, otp);

            if (response.success) {
                MySwal.fire({
                    icon: 'success',
                    title: 'Xác thực thành công!',
                    text: 'Vui lòng nhập mật khẩu mới',
                    timer: 1500,
                    showConfirmButton: false
                });

                setStep(Step.NEW_PASSWORD);
            }
        } catch (error: any) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: error.response?.data?.message || 'Mã OTP không hợp lệ hoặc đã hết hạn',
                confirmButtonColor: '#ef4444'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Mật khẩu xác nhận không khớp',
                confirmButtonColor: '#ef4444'
            });
            return;
        }

        if (newPassword.length < 6) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Mật khẩu phải có ít nhất 6 ký tự',
                confirmButtonColor: '#ef4444'
            });
            return;
        }

        setLoading(true);

        try {
            const response = await authApi.resetPassword(email, otp, newPassword);

            if (response.success) {
                await MySwal.fire({
                    icon: 'success',
                    title: 'Thành công!',
                    text: 'Mật khẩu đã được đặt lại thành công. Vui lòng đăng nhập.',
                    confirmButtonColor: '#10b981'
                });

                onClose();
            }
        } catch (error: any) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: error.response?.data?.message || 'Không thể đặt lại mật khẩu. Vui lòng thử lại.',
                confirmButtonColor: '#ef4444'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        setLoading(true);
        try {
            await authApi.requestPasswordReset(email);
            MySwal.fire({
                icon: 'success',
                title: 'Đã gửi lại!',
                text: 'Mã OTP mới đã được gửi đến email của bạn',
                timer: 2000,
                showConfirmButton: false
            });
            setCountdown(600);
        } catch (error: any) {
            MySwal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Không thể gửi lại mã OTP. Vui lòng thử lại.',
                confirmButtonColor: '#ef4444'
            });
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative animate-slideIn"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={loading}
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Header */}
                <div className="text-center mb-5">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-r from-red-500 to-pink-500 rounded-full mb-3">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800">Quên Mật Khẩu</h2>
                    <p className="text-xs text-gray-600 mt-1">
                        {step === Step.EMAIL && 'Nhập email để nhận mã OTP'}
                        {step === Step.OTP && 'Nhập mã OTP đã gửi đến email'}
                        {step === Step.NEW_PASSWORD && 'Đặt mật khẩu mới'}
                    </p>
                </div>

                {/* Step indicators */}
                <div className="flex justify-center mb-5">
                    <div className="flex items-center space-x-2">
                        {[1, 2, 3].map((s) => (
                            <React.Fragment key={s}>
                                <div
                                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${step >= s
                                            ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
                                            : 'bg-gray-200 text-gray-400'
                                        }`}
                                >
                                    {s}
                                </div>
                                {s < 3 && (
                                    <div
                                        className={`w-10 h-1 transition-all ${step > s ? 'bg-gradient-to-r from-red-500 to-pink-500' : 'bg-gray-200'
                                            }`}
                                    />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* Step 1: Email Input */}
                {step === Step.EMAIL && (
                    <form onSubmit={handleRequestOTP}>
                        <div className="mb-3">
                            <label className="block text-gray-700 text-sm font-semibold mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                                placeholder="your-email@example.com"
                                required
                                disabled={loading}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold py-2.5 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            {loading ? 'Đang gửi...' : 'Gửi mã OTP'}
                        </button>
                    </form>
                )}

                {/* Step 2: OTP Verification */}
                {step === Step.OTP && (
                    <form onSubmit={handleVerifyOTP}>
                        <div className="mb-3">
                            <label className="block text-gray-700 text-sm font-semibold mb-1">Mã OTP</label>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-center text-xl tracking-widest font-bold"
                                placeholder="000000"
                                maxLength={6}
                                required
                                disabled={loading}
                            />
                            {countdown > 0 && (
                                <p className="text-xs text-gray-600 mt-1.5 text-center">
                                    Mã OTP hết hạn sau: <span className="font-semibold text-red-500">{formatTime(countdown)}</span>
                                </p>
                            )}
                        </div>
                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold py-2.5 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed mb-2 text-sm"
                        >
                            {loading ? 'Đang xác thực...' : 'Xác thực OTP'}
                        </button>
                        <button
                            type="button"
                            onClick={handleResendOTP}
                            disabled={loading || countdown > 540}
                            className="w-full text-red-500 font-semibold py-2 hover:text-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            Gửi lại mã OTP
                        </button>
                    </form>
                )}

                {/* Step 3: New Password */}
                {step === Step.NEW_PASSWORD && (
                    <form onSubmit={handleResetPassword}>
                        <div className="mb-3">
                            <label className="block text-gray-700 text-sm font-semibold mb-1">Mật khẩu mới</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                                placeholder="Ít nhất 6 ký tự"
                                required
                                disabled={loading}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="block text-gray-700 text-sm font-semibold mb-1">Xác nhận mật khẩu</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                                placeholder="Nhập lại mật khẩu mới"
                                required
                                disabled={loading}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold py-2.5 px-4 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            {loading ? 'Đang đặt lại...' : 'Đặt lại mật khẩu'}
                        </button>
                    </form>
                )}
            </div>

            <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
        </div>
    );
};

export default ForgotPasswordModal;
