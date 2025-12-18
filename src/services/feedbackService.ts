import { FeedbackForm, FeedbackSubmission } from "../types/feedback";

const FEEDBACK_STORAGE_KEY = "lms_feedbacks";
const SUBMISSION_STORAGE_KEY = "lms_feedback_submissions";

const initialFeedbacks: FeedbackForm[] = [
  {
    id: "1",
    title: "Course Evaluation: Mathematics 101",
    description: "Please provide your feedback regarding the Mathematics course.",
    createdBy: "admin",
    createdAt: new Date().toISOString(),
    isActive: true,
    questions: [
      {
        id: "q1",
        question: "How would you rate the course content?",
        type: "rating",
        required: true,
      },
      {
        id: "q2",
        question: "What did you like most about the course?",
        type: "text",
        required: false,
      },
    ],
  },
  {
    id: "2",
    title: "Campus Facilities Feedback",
    description: "Let us know your thoughts on the new library facilities.",
    createdBy: "admin",
    createdAt: new Date().toISOString(),
    isActive: true,
    questions: [
      {
        id: "q1",
        question: "Is the library environment conducive to learning?",
        type: "multiple-choice",
        options: ["Yes", "No", "Somewhat"],
        required: true,
      },
    ],
  },
];

export const feedbackService = {
  getFeedbacks: async (): Promise<FeedbackForm[]> => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    const stored = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(initialFeedbacks));
      return initialFeedbacks;
    }
    return JSON.parse(stored);
  },

  getFeedbackById: async (id: string): Promise<FeedbackForm | undefined> => {
     await new Promise((resolve) => setTimeout(resolve, 300));
     const feedbacks = await feedbackService.getFeedbacks();
     return feedbacks.find(f => f.id === id);
  },

  createFeedback: async (feedback: Omit<FeedbackForm, "id" | "createdAt">): Promise<FeedbackForm> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const feedbacks = await feedbackService.getFeedbacks();
    
    const newFeedback: FeedbackForm = {
      ...feedback,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    
    feedbacks.push(newFeedback);
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedbacks));
    return newFeedback;
  },

  submitFeedback: async (submission: Omit<FeedbackSubmission, "id" | "submittedAt">): Promise<FeedbackSubmission> => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const storedSubmissions = localStorage.getItem(SUBMISSION_STORAGE_KEY);
    const submissions: FeedbackSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];

    const newSubmission: FeedbackSubmission = {
      ...submission,
      id: Math.random().toString(36).substr(2, 9),
      submittedAt: new Date().toISOString(),
    };

    submissions.push(newSubmission);
    localStorage.setItem(SUBMISSION_STORAGE_KEY, JSON.stringify(submissions));
    return newSubmission;
  },
  
  getSubmissions: async (formId: string): Promise<FeedbackSubmission[]> => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const storedSubmissions = localStorage.getItem(SUBMISSION_STORAGE_KEY);
      const submissions: FeedbackSubmission[] = storedSubmissions ? JSON.parse(storedSubmissions) : [];
      return submissions.filter(s => s.feedbackFormId === formId);
  }
};
