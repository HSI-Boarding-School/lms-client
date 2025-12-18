import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Send, CheckCircle2, Star, Loader2 } from "lucide-react";
import { feedbackService } from "@/services/feedbackService";
import { FeedbackForm } from "@/types/feedback";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";

export default function FillFeedback() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [feedback, setFeedback] = useState<FeedbackForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [hoveredRating, setHoveredRating] = useState<Record<string, number>>({});

  useEffect(() => {
    if (id) {
      loadFeedback(id);
    }
  }, [id]);

  const loadFeedback = async (feedbackId: string) => {
    try {
      const data = await feedbackService.getFeedbackById(feedbackId);
      setFeedback(data || null);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: string, value: string | number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback || !user) return;

    setSubmitting(true);
    try {
      await feedbackService.submitFeedback({
        feedbackFormId: feedback.id,
        studentId: user.id,
        studentName: user.name,
        answers: Object.entries(answers).map(([key, value]) => ({
          questionId: key,
          answer: value,
        })),
      });
      setCompleted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!feedback) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-full">
          <ArrowLeft className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-bold">Feedback form not found</h2>
        <p className="text-muted-foreground">The form you are looking for might have been removed or closed.</p>
        <Button onClick={() => navigate("/feedback")} className="mt-4">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="max-w-xl mx-auto mt-12 text-center space-y-8 animate-fadeIn">
        <Card className="border-green-100 dark:border-green-900 shadow-xl overflow-hidden">
          <div className="h-2 bg-green-500 w-full" />
          <CardContent className="pt-12 pb-12 space-y-6">
            <div className="flex justify-center mb-6">
              <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-6 animate-pulse-slow">
                <CheckCircle2 className="h-16 w-16 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Thank You!</h1>
              <p className="text-muted-foreground text-lg max-w-sm mx-auto">
                Your feedback has been submitted successfully. We appreciate your time.
              </p>
            </div>
            <Button 
              onClick={() => navigate("/feedback")} 
              className="px-8 mt-6 bg-green-600 hover:bg-green-700 text-white rounded-full shadow-lg hover:shadow-green-500/25 transition-all"
            >
              Return to Feedback List
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-24 animate-fadeIn">
      <div className="sticky top-0 z-30 bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur-sm py-4 border-b border-transparent transition-all">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/feedback")} 
          className="pl-0 flex justify-center items-center hover:pl-2 transition-all text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to list
        </Button>
      </div>

      <div className="space-y-2 text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          {feedback.title}
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          {feedback.description}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {feedback.questions.map((q, index) => (
          <Card 
            key={q.id} 
            className="border-0 shadow-md ring-1 ring-gray-200 dark:ring-gray-800 overflow-hidden transition-all duration-300 hover:shadow-lg hover:ring-blue-500/20"
          >
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <CardHeader className="pb-3 bg-gray-50/50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <CardTitle className="text-lg font-medium flex items-start gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 text-sm font-bold">
                  {index + 1}
                </span>
                <span className="pt-0.5">
                  {q.question}
                  {q.required && <span className="text-red-500 ml-1 text-sm font-normal" title="Required">*</span>}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {q.type === "text" && (
                <div className="relative">
                  <textarea
                    className="flex min-h-[120px] w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 resize-none dark:border-gray-800 dark:bg-gray-900/50"
                    placeholder="Type your answer here..."
                    value={answers[q.id] || ""}
                    onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    required={q.required}
                  />
                </div>
              )}

              {q.type === "rating" && (
                <div className="flex flex-col items-center justify-center gap-4 py-4">
                  <div className="flex gap-2 sm:gap-4">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => handleAnswerChange(q.id, rating)}
                        onMouseEnter={() => setHoveredRating(prev => ({ ...prev, [q.id]: rating }))}
                        onMouseLeave={() => setHoveredRating(prev => ({ ...prev, [q.id]: 0 }))}
                        className={cn(
                          "group relative p-3 sm:p-4 rounded-xl transition-all duration-200 hover:-translate-y-1",
                          answers[q.id] === rating
                            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 scale-110 shadow-md ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-900" 
                            : "hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-300 dark:text-gray-600 hover:text-yellow-400"
                        )}
                      >
                        <Star 
                          className={cn(
                            "h-8 w-8 sm:h-10 sm:w-10 transition-all duration-200",
                            (answers[q.id] as number) >= rating || (hoveredRating[q.id] >= rating)
                              ? "fill-yellow-400 text-yellow-400" 
                              : "fill-transparent"
                          )} 
                        />
                        <span className={cn(
                          "absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-medium transition-opacity",
                          answers[q.id] === rating ? "opacity-100 text-blue-600" : "opacity-0"
                        )}>
                          {rating === 1 ? "Poor" : rating === 5 ? "Great" : rating}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {q.type === "multiple-choice" && (
                <div className="grid gap-3">
                  {q.options?.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "relative flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-800/50",
                        answers[q.id] === option
                          ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 ring-1 ring-blue-500"
                          : "border-gray-200 dark:border-gray-800"
                      )}
                    >
                      <div className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all",
                        answers[q.id] === option
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-gray-300 dark:border-gray-600"
                      )}>
                        {answers[q.id] === option && <div className="h-2 w-2 rounded-full bg-white" />}
                      </div>
                      <input
                        type="radio"
                        name={q.id}
                        value={option}
                        checked={answers[q.id] === option}
                        onChange={() => handleAnswerChange(q.id, option)}
                        className="sr-only"
                        required={q.required}
                      />
                      <span className="font-medium text-sm sm:text-base">{option}</span>
                    </label>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        <div className="fixed bottom-0 left-0 lg:left-20 right-0 p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 z-40">
          <div className="max-w-2xl mx-auto flex justify-end">
            <Button 
              type="submit" 
              size="lg" 
              disabled={submitting}
              className="rounded-full flex justify-center items-center px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-5 w-5" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Feedback
                  <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
