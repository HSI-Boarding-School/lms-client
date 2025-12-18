export interface FeedbackQuestion {
  id: string;
  question: string;
  type: QuestionType;
  options?: string[]; // For multiple choice
  required: boolean;
}

export type QuestionType = "text" | "rating" | "multiple-choice";

export interface FeedbackForm {
  id: string;
  title: string;
  description: string;
  createdBy: string; // User ID
  createdAt: string;
  questions: FeedbackQuestion[];
  isActive: boolean;
}

export interface FeedbackSubmission {
  id: string;
  feedbackFormId: string;
  studentId: string;
  studentName: string;
  answers: {
    questionId: string;
    answer: string | number;
  }[];
  submittedAt: string;
}
