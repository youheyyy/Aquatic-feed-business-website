import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Flag, Beaker, Building2, Award, CheckCircle, Lightbulb, Leaf, ChevronDown } from 'lucide-react';
interface TimelineItem {
    year: string;
    title: string;
    description: string;
    icon: React.ReactNode;
}

interface ValueCard {
    icon: React.ReactNode;
    title: string;
    description: string;
}

interface TeamMember {
    name: string;
    position: string;
    image: string;
}

interface FAQItem {
    question: string;
    answer: string;
}

const API_URL = 'http://localhost:5000';
// Helper function to get full avatar URL
const getAvatarUrl = (avata: string | null | undefined) => {
    if (!avata) return null;

    // If avata already starts with http, return as is (external URL)
    if (avata.startsWith('http')) {
        return avata;
    }

    // Handle paths that start with /uploads or uploads
    if (avata.startsWith('/uploads') || avata.startsWith('uploads')) {
        const cleanPath = avata.startsWith('/') ? avata : `/${avata}`;
        return `${API_URL}${cleanPath}`;
    }

    // Default: prepend API URL
    return `${API_URL}${avata.startsWith('/') ? '' : '/'}${avata}`;
};


const AboutPage: React.FC = () => {
    const [openFAQ, setOpenFAQ] = useState<number | null>(null);
    const [team, setTeam] = useState<TeamMember[]>([]);
    const [loadingTeam, setLoadingTeam] = useState(false);


    const timelineData: TimelineItem[] = [
        {
            year: "Năm 2010",
            title: "Thành Lập AquaFeed",
            description: "Với đội ngũ sáng lập đầy nhiệt huyết, AquaFeed ra đời với sứ mệnh cung cấp giải pháp dinh dưỡng chất lượng cao, khởi đầu hành trình tại một nhà xưởng nhỏ ở Đồng bằng Sông Cửu Long.",
            icon: <Flag className="w-6 h-6" />
        },
        {
            year: "Năm 2014",
            title: "Sản Phẩm Đột Phá AquaPro",
            description: "Sau nhiều năm nghiên cứu, dòng sản phẩm AquaPro ra mắt, ứng dụng công nghệ enzyme tiên tiến giúp tối ưu hóa khả năng hấp thu dinh dưỡng, tạo tiếng vang lớn trong ngành.",
            icon: <Beaker className="w-6 h-6" />
        },
        {
            year: "Năm 2018",
            title: "Khánh Thành Nhà Máy Mới",
            description: "Nhà máy sản xuất hiện đại với công suất gấp 5 lần được đưa vào hoạt động, đáp ứng nhu cầu ngày càng tăng của thị trường và đảm bảo chất lượng sản phẩm đồng nhất.",
            icon: <Building2 className="w-6 h-6" />
        },
        {
            year: "Năm 2022",
            title: "Đạt Chứng Nhận GlobalG.A.P.",
            description: "AquaFeed vinh dự nhận chứng nhận GlobalG.A.P., khẳng định cam kết về chất lượng, an toàn thực phẩm và phát triển bền vững, mở đường cho việc xuất khẩu ra thị trường quốc tế.",
            icon: <Award className="w-6 h-6" />
        }
    ];

    const values: ValueCard[] = [
        {
            icon: <CheckCircle className="w-8 h-8" />,
            title: "Chất Lượng",
            description: "Sản phẩm đạt tiêu chuẩn quốc tế, đảm bảo hiệu suất vượt trội."
        },
        {
            icon: <Lightbulb className="w-8 h-8" />,
            title: "Đổi Mới",
            description: "Luôn tiên phong nghiên cứu và ứng dụng công nghệ mới."
        },
        {
            icon: <Leaf className="w-8 h-8" />,
            title: "Bền Vững",
            description: "Phát triển hài hòa giữa lợi ích kinh tế và bảo vệ môi trường."
        }
    ];

    // Fetch employees from API with fallback data
    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/employees');
                const employees = response.data.data || [];

                if (employees.length > 0) {
                    // Map API data to TeamMember format and take first 4
                    const teamMembers: TeamMember[] = employees.slice(0, 4).map((emp: any) => ({
                        name: emp.fullname || 'N/A',
                        position: emp.position || 'Nhân viên',
                        image: getAvatarUrl(emp.avata) || 'https://via.placeholder.com/150'
                    }));
                    setTeam(teamMembers);
                } else {
                    // Fallback to sample data if API returns empty
                    setTeam([
                        {
                            name: 'Nguyễn Văn A',
                            position: 'Giám đốc',
                            image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop'
                        },
                        {
                            name: 'Trần Thị B',
                            position: 'Trưởng phòng Kỹ thuật',
                            image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop'
                        },
                        {
                            name: 'Lê Văn C',
                            position: 'Chuyên viên Kinh doanh',
                            image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop'
                        },
                        {
                            name: 'Phạm Thị D',
                            position: 'Chuyên viên Tư vấn',
                            image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop'
                        }
                    ]);
                }
            } catch (error) {
                console.error('Error fetching employees:', error);
                // Fallback to sample data on error
                setTeam([
                    {
                        name: 'Nguyễn Văn A',
                        position: 'Giám đốc',
                        image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop'
                    },
                    {
                        name: 'Trần Thị B',
                        position: 'Trưởng phòng Kỹ thuật',
                        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop'
                    },
                    {
                        name: 'Lê Văn C',
                        position: 'Chuyên viên Kinh doanh',
                        image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop'
                    },
                    {
                        name: 'Phạm Thị D',
                        position: 'Chuyên viên Tư vấn',
                        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop'
                    }
                ]);
            }
        };
        fetchEmployees();
    }, []);

    const faqData: FAQItem[] = [
        {
            question: "Sản phẩm của AquaFeed có phù hợp với loại tôm/cá của tôi không?",
            answer: "Chúng tôi cung cấp đa dạng các dòng sản phẩm được nghiên cứu chuyên biệt cho từng loại thủy sản và giai đoạn phát triển khác nhau, từ tôm sú, tôm thẻ chân trắng đến cá tra, cá rô phi. Bạn có thể tham khảo chi tiết tại trang Sản phẩm hoặc liên hệ đội ngũ kỹ thuật của chúng tôi để được tư vấn chính xác nhất."
        },
        {
            question: "Làm thế nào để đặt hàng và chính sách vận chuyển ra sao?",
            answer: "Quý khách có thể đặt hàng trực tiếp qua hotline, website hoặc hệ thống đại lý phân phối của chúng tôi trên toàn quốc. AquaFeed có chính sách hỗ trợ vận chuyển linh hoạt, đảm bảo sản phẩm đến tay khách hàng trong thời gian sớm nhất và chất lượng tốt nhất. Vui lòng liên hệ bộ phận kinh doanh để biết thêm chi tiết."
        },
        {
            question: "Công ty có chính sách hỗ trợ kỹ thuật cho người nuôi không?",
            answer: "Chắc chắn có. Đội ngũ chuyên gia và kỹ sư thủy sản của chúng tôi luôn sẵn sàng tư vấn, hỗ trợ kỹ thuật trực tiếp tại ao nuôi, giúp khách hàng tối ưu hóa quy trình, quản lý dịch bệnh và đạt được hiệu quả kinh tế cao nhất. Đây là một phần trong cam kết đồng hành cùng nhà nông của AquaFeed."
        },
        {
            question: "Sản phẩm có đảm bảo tiêu chuẩn an toàn và bền vững không?",
            answer: "Tất cả sản phẩm của AquaFeed đều được sản xuất trên dây chuyền hiện đại, tuân thủ nghiêm ngặt các tiêu chuẩn chất lượng quốc tế như ISO 22000, GlobalG.A.P. Chúng tôi cam kết sử dụng nguồn nguyên liệu truy xuất được, không chứa kháng sinh cấm, góp phần vào sự phát triển bền vững của ngành thủy sản Việt Nam."
        }
    ];

    const toggleFAQ = (index: number) => {
        setOpenFAQ(openFAQ === index ? null : index);
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            {/* Hero Section */}
            <div className="py-10">
                <div className="container mx-auto px-4">
                    <div
                        className="min-h-[520px] flex flex-col gap-6 bg-cover bg-center bg-no-repeat rounded-xl items-center justify-center p-8 text-center"
                        style={{
                            backgroundImage: `linear-gradient(rgba(0, 51, 102, 0.6) 0%, rgba(0, 51, 102, 0.8) 100%), url("https://lh3.googleusercontent.com/aida-public/AB6AXuAnhbkjoqQCLvLI1hIYk3yYVkydnTnPGet_rYPeZKorHcfjJqWL_p0Ez2qfXBguRO3U-USM6sGw3Cl6KgAjm7EX3suazjdXwwWk42visBDJoDXmKNu4Xd1FR2pU-eRZFjT9TtESkL6R03Xdeho-Dcna9o6ik1ZIJUf18nOCeCMW7Dn-3w2UtGpeIF1Dl4RzIX5XbMmnUlhlki3pAQuaYUKERoUe8IoFUjMsnwsMZs3y0aw2mAZ8tKnPli9WsZyCkkvk6Y8qTF9DAQw")`
                        }}
                        data-aos="zoom-in"
                    >
                        <div className="flex flex-col gap-4 max-w-3xl" data-aos="fade-up" data-aos-delay="200">
                            <h1 className="text-white text-4xl md:text-6xl font-black leading-tight tracking-tight">
                                Vững Bước Cùng Nhà Nông Việt
                            </h1>
                            <h2 className="text-gray-200 text-base md:text-lg font-normal leading-relaxed">
                                Cung cấp giải pháp dinh dưỡng đột phá, đồng hành cùng sự phát triển bền vững của ngành thủy sản Việt Nam.
                            </h2>
                        </div>
                        <button className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-8 md:h-14 md:px-10 bg-yellow-500 hover:bg-yellow-600 text-blue-900 text-base font-bold leading-normal tracking-wide transition-colors" data-aos="fade-up" data-aos-delay="400">
                            <span className="truncate">Tìm Hiểu Sản Phẩm</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Timeline Section */}
            <div className="py-10 md:py-16 container mx-auto px-4">
                <h2 className="text-blue-900 dark:text-gray-200 text-3xl font-bold leading-tight tracking-tight text-center" data-aos="fade-up">
                    Hành Trình Phát Triển
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-center max-w-2xl mx-auto mt-4" data-aos="fade-up" data-aos-delay="100">
                    Từ những bước đi đầu tiên đến vị thế dẫn đầu ngành, mỗi cột mốc là một minh chứng cho khát vọng không ngừng nghỉ.
                </p>

                <div className="grid grid-cols-[auto_1fr] gap-x-6 max-w-3xl mx-auto mt-12">
                    {timelineData.map((item, index) => (
                        <React.Fragment key={index}>
                            <div className="flex flex-col items-center gap-1 pt-3" data-aos="fade-right" data-aos-delay={index * 100}>
                                <div className="text-green-600 dark:text-cyan-500 bg-green-100 dark:bg-cyan-900/20 p-2 rounded-full">
                                    {item.icon}
                                </div>
                                {index < timelineData.length - 1 && (
                                    <div className="w-px bg-gray-300 dark:bg-gray-600 grow"></div>
                                )}
                            </div>
                            <div className={`flex flex-1 flex-col ${index < timelineData.length - 1 ? 'pb-12' : ''} pt-2`} data-aos="fade-left" data-aos-delay={index * 100 + 50}>
                                <p className="text-green-600 dark:text-cyan-500 text-base font-medium leading-normal">
                                    {item.year}
                                </p>
                                <p className="text-gray-800 dark:text-gray-300 text-lg font-bold leading-normal mt-1">
                                    {item.title}
                                </p>
                                <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Mission & Values Section */}
            <div className="bg-white dark:bg-gray-800 py-10 md:py-20 rounded-xl mx-4">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col gap-4 text-center mb-10">
                        <h1 className="text-blue-900 dark:text-gray-200 tracking-tight text-3xl md:text-4xl font-bold leading-tight max-w-3xl mx-auto">
                            Sứ Mệnh & Giá Trị Cốt Lõi
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 text-base font-normal leading-relaxed max-w-3xl mx-auto">
                            Chúng tôi cam kết mang đến những sản phẩm chất lượng cao nhất, dựa trên nền tảng đổi mới không ngừng và tinh thần đồng hành cùng khách hàng.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                        {values.map((value, index) => (
                            <div
                                key={index}
                                className="flex flex-1 gap-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-6 flex-col text-center items-center hover:shadow-lg transition-shadow"
                                data-aos="flip-left"
                                data-aos-delay={index * 100}
                            >
                                <div className="text-cyan-500 bg-cyan-100 dark:bg-cyan-900/20 p-3 rounded-full">
                                    {value.icon}
                                </div>
                                <div className="flex flex-col gap-1">
                                    <h2 className="text-gray-800 dark:text-gray-200 text-xl font-bold leading-tight">
                                        {value.title}
                                    </h2>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm font-normal leading-normal">
                                        {value.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Team Section */}
            <div className="py-10 md:py-20 bg-white dark:bg-gray-800 rounded-xl mx-4">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-blue-900 dark:text-gray-200 text-3xl font-bold leading-tight tracking-tight" data-aos="fade-up">
                            Đội ngũ của chúng tôi
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mt-4 max-w-2xl mx-auto" data-aos="fade-up" data-aos-delay="100">
                            Đội ngũ chuyên gia giàu kinh nghiệm, tận tâm và nhiệt huyết trong lĩnh vực thủy sản.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {loadingTeam ? (
                            // Loading skeleton
                            Array.from({ length: 4 }).map((_, index) => (
                                <div key={index} className="text-center animate-pulse">
                                    <div className="w-40 h-40 rounded-full mx-auto bg-gray-300 dark:bg-gray-600"></div>
                                    <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded mt-4 mx-auto w-32"></div>
                                    <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded mt-2 mx-auto w-24"></div>
                                </div>
                            ))
                        ) : team.length > 0 ? (
                            team.map((member, index) => (
                                <div key={index} className="text-center">
                                    <img
                                        className="w-40 h-40 rounded-full mx-auto object-cover shadow-lg"
                                        src={member.image}
                                        alt={member.name}
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150';
                                        }}
                                    />
                                    <h3 className="text-gray-800 dark:text-gray-200 text-lg font-bold mt-4">
                                        {member.name}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                                        {member.position}
                                    </p>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center text-gray-500 dark:text-gray-400">
                                Không có thông tin nhân viên
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div className="py-10 md:py-20 bg-white dark:bg-gray-800 rounded-xl mx-4">
                <div className="max-w-3xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-blue-900 dark:text-gray-200 text-3xl font-bold leading-tight tracking-tight">
                            Câu Hỏi Thường Gặp (FAQ)
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 mt-4 max-w-2xl mx-auto">
                            Tìm câu trả lời cho các câu hỏi phổ biến về sản phẩm, dịch vụ và chính sách của chúng tôi.
                        </p>
                    </div>

                    <div className="space-y-6">
                        {faqData.map((faq, index) => (
                            <div
                                key={index}
                                className="p-6 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 cursor-pointer"
                                onClick={() => toggleFAQ(index)}
                                data-aos="fade-up"
                                data-aos-delay={index * 100}
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="text-gray-800 dark:text-gray-200 font-semibold pr-4">
                                        {faq.question}
                                    </h3>
                                    <ChevronDown
                                        className={`text-gray-600 dark:text-gray-400 transition-transform flex-shrink-0 ${openFAQ === index ? 'rotate-180' : ''
                                            }`}
                                    />
                                </div>
                                {openFAQ === index && (
                                    <div className="mt-4 text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                                        <p>{faq.answer}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutPage;