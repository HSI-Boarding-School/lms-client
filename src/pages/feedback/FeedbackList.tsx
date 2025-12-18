import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Plus, Loader2, MessageSquare, ArrowRight, Calendar, HelpCircle } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { feedbackService } from "@/services/feedbackService";
import { FeedbackForm } from "@/types/feedback";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function FeedbackList() {
  const [feedbacks, setFeedbacks] = useState<FeedbackForm[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { getRole } = useAuthStore();
  const role = getRole();
  const canCreate = role === "ADMIN" || role === "TEACHER";

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    try {
      const data = await feedbackService.getFeedbacks();
      setFeedbacks(data);
    } catch (error) {
      console.error("Failed to load feedbacks", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/50">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Feedback & Surveys
          </h1>
          <p className="text-muted-foreground">
            {role === "STUDENT"
              ? "Share your voice and help us improve the learning experience."
              : "Manage and track feedback from students and staff."}
          </p>
        </div>
        {canCreate && (
          <Button 
            onClick={() => navigate("/feedback/create")}
            className="bg-gradient-to-r flex items-center justify-between from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create New Feedback
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        </div>
      ) : feedbacks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl bg-gray-50/50 dark:bg-gray-900/50">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-full shadow-sm mb-4">
            <MessageSquare className="h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">No feedback forms yet</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mt-2">
            {canCreate 
              ? "Get started by creating your first feedback form to gather insights."
              : "Check back later for new surveys and feedback forms."}
          </p>
          {canCreate && (
            <Button 
              variant="secondary" 
              className="mt-6"
              onClick={() => navigate("/feedback/create")}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Feedback
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {feedbacks.map((feedback, index) => (
            <Card 
              key={feedback.id} 
              className={cn(
                "group flex flex-col border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 backdrop-blur-sm transition-all duration-300 hover:shadow-xl hover:border-blue-500/30 dark:hover:border-blue-500/30",
                "animate-slideUp"
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start gap-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${
                    index % 3 === 0 ? 'from-blue-500/10 to-cyan-500/10 text-blue-600 dark:text-blue-400' :
                    index % 3 === 1 ? 'from-purple-500/10 to-pink-500/10 text-purple-600 dark:text-purple-400' :
                    'from-emerald-500/10 to-teal-500/10 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  {feedback.isActive ? (
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800">
                      Active
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700">
                      Closed
                    </span>
                  )}
                </div>
                <CardTitle className="mt-4 text-xl line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {feedback.title}
                </CardTitle>
                <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                  {feedback.description || "No description provided."}
                </p>
              </CardHeader>
              
              <CardContent className="flex-1 pb-4">
                <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" />
                    <span>{feedback.questions.length} Questions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(feedback.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="pt-0">
                <Button 
                  className="w-full flex items-center justify-between group-hover:bg-blue-600 group-hover:text-white transition-all duration-300" 
                  variant={role === "STUDENT" ? "primary" : "secondary"}
                  onClick={() => navigate(`/feedback/${feedback.id}`)}
                >
                  {role === "STUDENT" ? "Start Survey" : "View Details"}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
