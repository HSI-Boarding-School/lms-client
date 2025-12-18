import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Plus,
  Trash2,
  Save,
  ArrowLeft,
  GripVertical,
  Settings2,
} from "lucide-react";
import { feedbackService } from "@/services/feedbackService";
import { FeedbackQuestion, QuestionType } from "@/types/feedback";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/utils";

export default function CreateFeedback() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<FeedbackQuestion[]>([
    {
      id: Date.now().toString(),
      question: "",
      type: "text",
      required: false,
    },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuthStore();

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now().toString(),
        question: "",
        type: "text",
        required: false,
      },
    ]);
  };

  const removeQuestion = (id: string) => {
    if (questions.length === 1) return;
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const updateQuestion = (id: string, updates: Partial<FeedbackQuestion>) => {
    setQuestions(
      questions.map((q) => (q.id === id ? { ...q, ...updates } : q))
    );
  };

  const updateOption = (qId: string, optIndex: number, value: string) => {
    const question = questions.find((q) => q.id === qId);
    if (!question || !question.options) return;

    const newOptions = [...question.options];
    newOptions[optIndex] = value;
    updateQuestion(qId, { options: newOptions });
  };

  const addOption = (qId: string) => {
    const question = questions.find((q) => q.id === qId);
    const currentOptions = question?.options || [];
    updateQuestion(qId, { options: [...currentOptions, ""] });
  };

  const removeOption = (qId: string, optIndex: number) => {
    const question = questions.find((q) => q.id === qId);
    if (!question || !question.options) return;

    const newOptions = question.options.filter((_, i) => i !== optIndex);
    updateQuestion(qId, { options: newOptions });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    setSubmitting(true);
    try {
      await feedbackService.createFeedback({
        title,
        description,
        questions,
        createdBy: user?.id || "unknown",
        isActive: true,
      });
      navigate("/feedback");
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-fadeIn">
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="neumorphic"
          size="md"
          onClick={() => navigate("/feedback")}
          className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Create Feedback Form
          </h1>
          <p className="text-muted-foreground text-sm">
            Design your survey and collect responses.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <Card className="border-0 shadow-lg bg-white dark:bg-gray-900 rounded-2xl overflow-hidden ring-1 ring-gray-200 dark:ring-gray-800">
          <div className="h-2 bg-gradient-to-r from-blue-500 to-purple-500" />
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">General Information</CardTitle>
            <CardDescription>
              Provide basic details about this feedback form.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-base font-medium">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Course Evaluation 2024"
                required
                className="h-12 text-lg px-4 rounded-xl border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the survey's purpose..."
                className="rounded-xl border-gray-200 dark:border-gray-700 h-10"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-blue-500" />
              Questions
            </h2>
            <Button
              type="button"
              onClick={addQuestion}
              variant="primary"
              className="bg-blue-600 flex justify-center items-center hover:bg-blue-700 text-white rounded-full px-6 shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
            >
              <Plus className="mr-2 h-4 w-4" /> Add Question
            </Button>
          </div>

          <div className="space-y-4">
            {questions.map((q, index) => (
              <Card
                key={q.id}
                className={cn(
                  "group relative overflow-hidden transition-all duration-300 border-l-4 rounded-xl hover:shadow-md",
                  "border-l-blue-500 border-t-gray-100 border-r-gray-100 border-b-gray-100",
                  "dark:border-t-gray-800 dark:border-r-gray-800 dark:border-b-gray-800"
                )}
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                <CardContent className="pt-6 space-y-6">
                  <div className="flex gap-4 items-start">
                    <div className="pt-2 text-muted-foreground cursor-grab active:cursor-grabbing opacity-50 hover:opacity-100">
                      <GripVertical className="h-5 w-5" />
                    </div>

                    <div className="flex-1 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2 space-y-2">
                          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                            Question {index + 1}
                          </Label>
                          <Input
                            value={q.question}
                            onChange={(e) =>
                              updateQuestion(q.id, { question: e.target.value })
                            }
                            placeholder="Type your question here..."
                            required
                            className="font-medium rounded-lg"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                            Type
                          </Label>
                          <select
                            className="flex h-10 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={q.type}
                            onChange={(e) =>
                              updateQuestion(q.id, {
                                type: e.target.value as QuestionType,
                                options:
                                  e.target.value === "multiple-choice"
                                    ? [""]
                                    : undefined,
                              })
                            }
                          >
                            <option value="text">Text Answer</option>
                            <option value="rating">Rating (1-5)</option>
                            <option value="multiple-choice">
                              Multiple Choice
                            </option>
                          </select>
                        </div>
                      </div>

                      {q.type === "multiple-choice" && (
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg space-y-3">
                          <Label className="text-xs font-semibold text-muted-foreground">
                            Answer Options
                          </Label>
                          <div className="space-y-2">
                            {q.options?.map((opt, optIndex) => (
                              <div
                                key={optIndex}
                                className="flex gap-2 items-center animate-fadeIn"
                              >
                                <div className="h-4 w-4 rounded-full border-2 border-gray-300 dark:border-gray-600" />
                                <Input
                                  value={opt}
                                  onChange={(e) =>
                                    updateOption(q.id, optIndex, e.target.value)
                                  }
                                  placeholder={`Option ${optIndex + 1}`}
                                  className="h-9 bg-white dark:bg-gray-900"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="md"
                                  onClick={() => removeOption(q.id, optIndex)}
                                  className="h-9 w-9 text-muted-foreground hover:text-red-500"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => addOption(q.id)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                          >
                            <Plus className="mr-2 h-4 w-4" /> Add Another Option
                          </Button>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`required-${q.id}`}
                            checked={q.required}
                            onChange={(e) =>
                              updateQuestion(q.id, {
                                required: e.target.checked,
                              })
                            }
                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                          <Label
                            htmlFor={`required-${q.id}`}
                            className="mb-0 cursor-pointer select-none"
                          >
                            Required Question
                          </Label>
                        </div>

                        {questions.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeQuestion(q.id)}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="fixed bottom-0 left-0 lg:left-20 right-0 p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-t border-gray-200 dark:border-gray-800 z-40 transition-all duration-300">
          <div className="max-w-4xl mx-auto flex justify-end gap-4">
            <Button
              type="button"
              variant="neumorphic"
              onClick={() => navigate("/feedback")}
              className="px-6"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="px-8 flex justify-center items-center bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
            >
              {submitting ? (
                <>
                  <div className="animate-spin mr-2 h-4 w-4 border-2 border-b-transparent rounded-full" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Form
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
