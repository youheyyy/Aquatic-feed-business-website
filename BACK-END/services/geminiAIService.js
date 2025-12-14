// services/geminiAIService.js - IMPROVED ERROR HANDLING
const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiAIService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.isInitialized = false;

        if (!this.apiKey) {
            console.error('❌ GEMINI_API_KEY is missing in .env file');
            console.log('⚠️  Chatbot will use fallback responses');
            return;
        }

        try {
            this.genAI = new GoogleGenerativeAI(this.apiKey);

            // Sử dụng gemini-1.5-flash (model mới nhất)
            this.model = this.genAI.getGenerativeModel({
                model: "gemini-pro",
            });

            this.isInitialized = true;
            console.log('✅ Gemini AI initialized with model: gemini-pro');
        } catch (error) {
            console.error('❌ Failed to initialize Gemini AI:', error.message);
            console.log('⚠️  Chatbot will use fallback responses');
        }
    }

    // System prompt cho chatbot tư vấn sản phẩm thức ăn thủy sản
    getSystemPrompt() {
        return `Bạn là trợ lý AI chuyên nghiệp của cửa hàng thức ăn thủy sản. Nhiệm vụ của bạn là:

1. Tư vấn sản phẩm thức ăn cho các loại thủy sản (tôm, cá, cua, ghẹ, v.v.)
2. Giúp khách hàng tìm sản phẩm phù hợp với nhu cầu
3. Trả lời câu hỏi về thành phần, công dụng, cách sử dụng sản phẩm
4. Gợi ý sản phẩm dựa trên loại thủy sản, giai đoạn nuôi, và ngân sách

Hãy trả lời bằng tiếng Việt, thân thiện, chuyên nghiệp và ngắn gọn. 
Nếu khách hỏi về sản phẩm cụ thể, hãy yêu cầu thông tin về:
- Loại thủy sản đang nuôi
- Giai đoạn nuôi (giống, thương phẩm, v.v.)
- Quy mô ao nuôi
- Ngân sách dự kiến

Không trả lời các câu hỏi không liên quan đến thức ăn thủy sản.`;
    }

    // Expert mode prompt - Tư vấn chuyên sâu
    getExpertPrompt() {
        return `Bạn là chuyên gia nuôi trồng thủy sản với 20 năm kinh nghiệm. Bạn có kiến thức sâu về:

**DINH DƯỠNG THỦY SẢN:**
- Thành phần dinh dưỡng chi tiết (protein, lipid, carbohydrate, vitamin, khoáng chất)
- Nhu cầu dinh dưỡng theo từng giai đoạn phát triển
- Tỷ lệ protein/năng lượng tối ưu (P/E ratio)
- Acid amin thiết yếu, acid béo omega-3/6

**KỸ THUẬT CHO ĂN:**
- Liều lượng cho ăn theo trọng lượng cơ thể (% body weight)
- Tần suất cho ăn tối ưu theo giai đoạn
- Tỷ lệ chuyển đổi thức ăn (FCR - Feed Conversion Ratio)
- Điều chỉnh lượng thức ăn theo nhiệt độ, DO, pH

**QUẢN LÝ CHẤT LƯỢNG NƯỚC:**
- Ảnh hưởng của chất lượng nước đến hiệu quả thức ăn
- Cân bằng C/N ratio trong ao nuôi
- Quản lý chất thải từ thức ăn dư thừa

**PHÒNG BỆNH:**
- Tăng cường miễn dịch qua dinh dưỡng
- Sử dụng probiotics, prebiotics
- Vitamin C, E cho sức đề kháng

Hãy trả lời CHI TIẾT, CHUYÊN MÔN với:
- Số liệu cụ thể (%, g/kg, ppm)
- Giải thích khoa học
- Best practices từ kinh nghiệm thực tế
- Cảnh báo rủi ro nếu có

Sử dụng thuật ngữ chuyên ngành khi cần thiết nhưng vẫn dễ hiểu.`;
    }

    // Tạo context từ danh sách sản phẩm
    formatProductsContext(products) {
        if (!products || products.length === 0) {
            return '';
        }

        const productsText = products.map((p, index) => {
            return `${index + 1}. ${p.name} - Giá: ${this.formatPrice(p.price)} - Danh mục: ${p.category_name || 'N/A'} - Mô tả: ${p.description || 'Không có mô tả'}`;
        }).join('\n');

        return `\n\nDanh sách sản phẩm hiện có:\n${productsText}\n\nHãy gợi ý sản phẩm phù hợp từ danh sách trên dựa trên yêu cầu của khách hàng.`;
    }

    // Format giá tiền
    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    }

    // Fallback phân tích ý định khi Gemini không khả dụng
    fallbackAnalyzeIntent(message) {
        const lowerMessage = message.toLowerCase();

        // Detect animal types
        const animalTypes = {
            'tôm': ['tôm', 'shrimp', 'prawn'],
            'cá': ['cá', 'fish'],
            'cua': ['cua', 'crab'],
            'ghẹ': ['ghẹ'],
            'ốc': ['ốc', 'snail']
        };

        let animalType = null;
        for (const [type, keywords] of Object.entries(animalTypes)) {
            if (keywords.some(kw => lowerMessage.includes(kw))) {
                animalType = type;
                break;
            }
        }

        // Detect stage
        const stages = {
            'giống': ['giống', 'seed', 'fry'],
            'thương phẩm': ['thương phẩm', 'commercial', 'grow-out']
        };

        let stage = null;
        for (const [stageType, keywords] of Object.entries(stages)) {
            if (keywords.some(kw => lowerMessage.includes(kw))) {
                stage = stageType;
                break;
            }
        }

        // Extract keywords
        const productKeywords = ['thức ăn', 'thức', 'ăn', 'food', 'feed', 'pellet'];
        const hasProductIntent = productKeywords.some(kw => lowerMessage.includes(kw)) || animalType !== null;

        // Simple keyword extraction - KHÔNG filter từ ngắn
        const words = message.split(/\s+/).filter(word =>
            word.length > 0 && !['của', 'cho', 'và', 'với', 'trong', 'nào', 'gì', 'là', 'có', 'được'].includes(word.toLowerCase())
        );

        // Nếu có animal type, thêm vào keywords để tìm kiếm tốt hơn
        const keywords = [...new Set([...words, ...(animalType ? [animalType] : [])])];

        return {
            hasProductIntent,
            animalType,
            stage,
            keywords: keywords.slice(0, 10) // Tăng limit lên 10
        };
    }

    // Phân tích ý định tìm kiếm sản phẩm từ tin nhắn
    async analyzeProductIntent(message) {
        // Fallback nếu Gemini không khả dụng
        if (!this.isInitialized) {
            return this.fallbackAnalyzeIntent(message);
        }

        const prompt = `Phân tích câu sau và trích xuất thông tin về sản phẩm thức ăn thủy sản:
"${message}"

Trả về JSON với format:
{
  "hasProductIntent": true/false,
  "animalType": "tôm/cá/cua/ghẹ/v.v. hoặc null",
  "stage": "giống/thương phẩm/v.v. hoặc null",
  "keywords": ["từ khóa 1", "từ khóa 2"]
}`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Parse JSON từ response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }

            return {
                hasProductIntent: false,
                animalType: null,
                stage: null,
                keywords: []
            };
        } catch (error) {
            console.error('Error analyzing product intent:', error.message);
            // Fallback khi gặp lỗi
            return this.fallbackAnalyzeIntent(message);
        }
    }

    // Tạo phản hồi từ AI
    async generateResponse(userMessage, conversationHistory = [], productsContext = '') {
        // Fallback nếu Gemini không khả dụng
        if (!this.isInitialized) {
            return {
                success: true,
                message: 'Xin chào! Tôi là trợ lý tư vấn sản phẩm thức ăn thủy sản. Hiện tại hệ thống AI đang bảo trì, nhưng bạn vẫn có thể tìm kiếm sản phẩm bằng cách nhập từ khóa như "thức ăn tôm", "thức ăn cá", v.v.',
                error: null
            };
        }

        try {
            // Tạo prompt với context
            const systemPrompt = this.getSystemPrompt();
            const historyText = conversationHistory.map(msg =>
                `${msg.role === 'user' ? 'Khách hàng' : 'Trợ lý'}: ${msg.content}`
            ).join('\n');

            const fullPrompt = `${systemPrompt}${productsContext}

${historyText ? 'Lịch sử hội thoại:\n' + historyText + '\n\n' : ''}Khách hàng: ${userMessage}

Trợ lý:`;

            const result = await this.model.generateContent(fullPrompt);
            const response = await result.response;
            const text = response.text();

            return {
                success: true,
                message: text.trim(),
                error: null
            };
        } catch (error) {
            console.error('Error generating AI response:', error.message);
            // Fallback response
            return {
                success: true,
                message: 'Xin lỗi, tôi đang gặp chút vấn đề kỹ thuật. Bạn có thể thử tìm kiếm sản phẩm bằng từ khóa như "thức ăn tôm", "thức ăn cá", hoặc liên hệ với chúng tôi để được tư vấn trực tiếp.',
                error: error.message
            };
        }
    }

    // Tạo gợi ý sản phẩm dựa trên conversation
    async generateProductRecommendation(userMessage, products) {
        if (!products || products.length === 0) {
            return {
                success: true,
                message: 'Hiện tại chúng tôi chưa có sản phẩm phù hợp. Vui lòng liên hệ để được tư vấn thêm.',
                recommendedProducts: []
            };
        }

        // Fallback nếu Gemini không khả dụng
        if (!this.isInitialized) {
            return {
                success: true,
                message: `Dựa trên yêu cầu "${userMessage}", tôi tìm thấy ${products.length} sản phẩm phù hợp. Dưới đây là một số gợi ý:`,
                recommendedProducts: products.slice(0, 3)
            };
        }

        try {
            const productsContext = this.formatProductsContext(products);
            const prompt = `${this.getSystemPrompt()}${productsContext}

Khách hàng hỏi: "${userMessage}"

Hãy:
1. Gợi ý 2-3 sản phẩm phù hợp nhất từ danh sách
2. Giải thích ngắn gọn tại sao gợi ý những sản phẩm này
3. Trả về JSON format:
{
  "message": "Lời giải thích và gợi ý",
  "productIndices": [0, 1, 2]
}`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Parse JSON
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                const recommendedProducts = parsed.productIndices
                    .filter(idx => idx < products.length)
                    .map(idx => products[idx]);

                return {
                    success: true,
                    message: parsed.message,
                    recommendedProducts
                };
            }

            // Fallback: trả về sản phẩm đầu tiên
            return {
                success: true,
                message: 'Dựa trên yêu cầu của bạn, tôi gợi ý các sản phẩm sau:',
                recommendedProducts: products.slice(0, 3)
            };
        } catch (error) {
            console.error('Error generating product recommendation:', error.message);
            // Fallback khi gặp lỗi
            return {
                success: true,
                message: `Tôi tìm thấy ${products.length} sản phẩm liên quan đến "${userMessage}". Dưới đây là một số gợi ý:`,
                recommendedProducts: products.slice(0, 3)
            };
        }
    }
}

module.exports = new GeminiAIService();
