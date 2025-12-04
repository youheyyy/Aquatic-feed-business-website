// src/types/feedback.ts

export interface Feedback {
  feedbackid: number;
  customerid: number;
  productid: number;
  rating: number;
  comment?: string;
  createat: string;
  updateat: string;
  customer_name?: string;
  customer_email?: string;
  customer_avatar?: string;
  product_name?: string;
  product_price?: number;
  product_image?: string;
}

export interface FeedbackStats {
  average_rating: number;
  total_reviews: number;
}

export interface FeedbackResponse {
  success: boolean;
  message: string;
  data?: Feedback | Feedback[] | {
    feedbacks: Feedback[];
    statistics: FeedbackStats;
  } | FeedbackStats;
  error?: string;
  feedbackId?: number;
}

export interface CreateFeedbackData {
  customerid: number;
  productid: number;
  rating: number;
  comment?: string;
}

export interface UpdateFeedbackData {
  rating?: number;
  comment?: string;
}