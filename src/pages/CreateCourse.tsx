import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TrainerLayout from "@/components/TrainerLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  Brain,
  Video,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  saveCourse,
  generateCourseId,
  generateModuleId,
  generateLessonId,
  calculateCourseStats,
  saveLessonContent,
} from "@/services/courseService";
import { uploadVideoToBlob, UploadProgress } from "@/services/azureBlobService";
import { processLessonVideo } from "@/services/lessonAIService";
import { Course, Module, Lesson } from "@/data/courses";
import { useUser } from "@/context/UserContext";

type Step = "info" | "modules" | "lessons" | "processing" | "complete";

interface LessonForm {
  title: string;
  duration: string;
  type: "video" | "reading" | "exercise" | "quiz";
  file?: File;
  uploadProgress?: number;
  blobUrl?: string;
  blobName?: string;
  transcript?: string;
  aiSummary?: string;
  processing?: boolean;
  error?: string;
}

interface ModuleForm {
  title: string;
  lessons: LessonForm[];
}

const CreateCourse = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [step, setStep] = useState<Step>("info");
  const [loading, setLoading] = useState(false);

  // Step 1: Course Info
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDescription, setCourseDescription] = useState("");
  const [courseCategory, setCourseCategory] = useState("");
  const [courseImage, setCourseImage] = useState("");

  // Step 2 & 3: Modules and Lessons
  const [modules, setModules] = useState<ModuleForm[]>([
    { title: "", lessons: [] },
  ]);
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);

  // Step 4: Processing
  const [processingStatus, setProcessingStatus] = useState("");

  const categories = [
    "AI / ML",
    "Data",
    "Cloud",
    "DevOps",
    "Web Development",
    "Mobile Development",
  ];

  const placeholderImages = [
    "/placeholder.svg",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400",
    "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=400",
  ];

  // Module Management
  const addModule = () => {
    setModules([...modules, { title: "", lessons: [] }]);
  };

  const removeModule = (index: number) => {
    if (modules.length === 1) {
      toast.error("Course must have at least one module");
      return;
    }
    const newModules = modules.filter((_, i) => i !== index);
    setModules(newModules);
    if (activeModuleIndex >= newModules.length) {
      setActiveModuleIndex(newModules.length - 1);
    }
  };

  const updateModuleTitle = (index: number, title: string) => {
    const newModules = [...modules];
    newModules[index].title = title;
    setModules(newModules);
  };

  // Lesson Management
  const addLesson = (moduleIndex: number) => {
    const newModules = [...modules];
    newModules[moduleIndex].lessons.push({
      title: "",
      duration: "0m",
      type: "video",
    });
    setModules(newModules);
  };

  const removeLesson = (moduleIndex: number, lessonIndex: number) => {
    const newModules = [...modules];
    newModules[moduleIndex].lessons = newModules[moduleIndex].lessons.filter(
      (_, i) => i !== lessonIndex
    );
    setModules(newModules);
  };

  const updateLesson = (
    moduleIndex: number,
    lessonIndex: number,
    updates: Partial<LessonForm>
  ) => {
    const newModules = [...modules];
    newModules[moduleIndex].lessons[lessonIndex] = {
      ...newModules[moduleIndex].lessons[lessonIndex],
      ...updates,
    };
    setModules(newModules);
  };

  const handleVideoSelect = (
    moduleIndex: number,
    lessonIndex: number,
    file: File
  ) => {
    updateLesson(moduleIndex, lessonIndex, { file });
    toast.success("Video selected. It will be uploaded when you create the course.");
  };

  // Validation
  const validateStep = (): boolean => {
    if (step === "info") {
      if (!courseTitle || !courseDescription || !courseCategory) {
        toast.error("Please fill in all required fields");
        return false;
      }
      return true;
    }

    if (step === "modules") {
      const hasEmptyModules = modules.some((m) => !m.title.trim());
      if (hasEmptyModules) {
        toast.error("All modules must have a title");
        return false;
      }
      if (modules.length === 0) {
        toast.error("Course must have at least one module");
        return false;
      }
      return true;
    }

    if (step === "lessons") {
      const hasEmptyLessons = modules.some((m) =>
        m.lessons.some((l) => !l.title.trim())
      );
      if (hasEmptyLessons) {
        toast.error("All lessons must have a title");
        return false;
      }

      const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);
      if (totalLessons === 0) {
        toast.error("Course must have at least one lesson");
        return false;
      }

      return true;
    }

    return true;
  };

  // Course Creation and Processing
  const createCourse = async () => {
    if (!validateStep()) return;

    setLoading(true);
    setStep("processing");
    setProcessingStatus("Creating course...");

    try {
      const courseId = generateCourseId(courseTitle);

      // Process videos and generate AI content
      const processedModules: Module[] = [];

      for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex++) {
        const module = modules[moduleIndex];
        setProcessingStatus(
          `Processing module ${moduleIndex + 1}/${modules.length}: ${module.title}...`
        );

        const processedLessons: Lesson[] = [];

        for (
          let lessonIndex = 0;
          lessonIndex < module.lessons.length;
          lessonIndex++
        ) {
          const lesson = module.lessons[lessonIndex];
          setProcessingStatus(
            `Processing ${module.title} - Lesson ${lessonIndex + 1}/${module.lessons.length}: ${lesson.title}...`
          );

          const lessonId = generateLessonId();
          let videoUrl = "";
          let blobName = "";

          // Upload video if provided
          if (lesson.file) {
            setProcessingStatus(`Uploading video for: ${lesson.title}...`);

            const uploadResult = await uploadVideoToBlob(
              lesson.file,
              courseId,
              lessonId,
              (progress: UploadProgress) => {
                updateLesson(moduleIndex, lessonIndex, {
                  uploadProgress: progress.percentage,
                });
              }
            );

            videoUrl = uploadResult.blobUrl;
            blobName = uploadResult.blobName;

            // Process video with AI
            setProcessingStatus(
              `Generating AI content for: ${lesson.title}...`
            );

            try {
              const aiResult = await processLessonVideo(videoUrl, (progress) => {
                setProcessingStatus(
                  `AI Processing ${lesson.title}: ${progress.message}`
                );
              });

              // Save lesson content
              saveLessonContent(lessonId, {
                videoUrl,
                blobUrl: videoUrl,
                transcript: aiResult.transcript,
                aiSummary: aiResult.aiSummary,
                lastUpdated: new Date().toISOString(),
              });

              updateLesson(moduleIndex, lessonIndex, {
                transcript: aiResult.transcript,
                aiSummary: aiResult.aiSummary,
              });

              toast.success(`AI content generated for: ${lesson.title}`);
            } catch (aiError) {
              console.error("AI processing failed:", aiError);
              toast.warning(
                `Video uploaded but AI processing failed for: ${lesson.title}`
              );
            }
          }

          processedLessons.push({
            id: lessonId,
            title: lesson.title,
            duration: lesson.duration,
            type: lesson.type,
            completed: false,
            videoUrl,
            blobName,
          });
        }

        processedModules.push({
          id: generateModuleId(),
          title: module.title,
          lessons: processedLessons,
        });
      }

      // Calculate course stats
      const stats = calculateCourseStats(processedModules);

      // Create course object
      const newCourse: Course = {
        id: courseId,
        title: courseTitle,
        description: courseDescription,
        image: courseImage || placeholderImages[0],
        lessons: stats.lessons,
        duration: stats.duration,
        students: 0,
        category: courseCategory,
        modules: processedModules,
        isCreated: true,
        createdBy: user?.email || "Unknown",
        createdAt: new Date().toISOString(),
      };

      // Save course
      saveCourse(newCourse);

      setProcessingStatus("Course created successfully!");
      setStep("complete");
      toast.success("Course created and published!");

      setTimeout(() => {
        navigate("/trainer/courses");
      }, 2000);
    } catch (error) {
      console.error("Course creation failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create course"
      );
      setStep("lessons");
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => {
    const steps = [
      { id: "info", label: "Course Info", icon: BookOpen },
      { id: "modules", label: "Modules", icon: Plus },
      { id: "lessons", label: "Lessons", icon: Video },
      { id: "processing", label: "Processing", icon: Brain },
    ];

    const currentStepIndex = steps.findIndex((s) => s.id === step);

    return (
      <div className="flex items-center justify-between mb-8">
        {steps.map((s, index) => {
          const Icon = s.icon;
          const isActive = s.id === step;
          const isComplete = index < currentStepIndex;

          return (
            <div key={s.id} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isComplete
                      ? "bg-success text-success-foreground"
                      : isActive
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isComplete ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <span
                  className={`text-xs mt-2 ${
                    isActive ? "text-foreground font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-2 ${
                    isComplete ? "bg-success" : "bg-border"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <TrainerLayout>
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/trainer/courses")}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to courses
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Create New Course
          </h1>
          <p className="text-muted-foreground">
            Follow the steps to create and publish your course
          </p>
        </div>

        {step !== "complete" && renderStepIndicator()}

        {/* Step 1: Course Info */}
        {step === "info" && (
          <Card>
            <CardHeader>
              <CardTitle>Course Information</CardTitle>
              <CardDescription>
                Provide basic details about your course
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">
                  Course Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g., Advanced Machine Learning"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  Description <span className="text-destructive">*</span>
                </Label>
                <textarea
                  id="description"
                  placeholder="Describe what students will learn..."
                  value={courseDescription}
                  onChange={(e) => setCourseDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent/30 resize-none"
                  rows={5}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">
                  Category <span className="text-destructive">*</span>
                </Label>
                <select
                  id="category"
                  value={courseCategory}
                  onChange={(e) => setCourseCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-accent/30"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Course Image URL (Optional)</Label>
                <Input
                  id="image"
                  placeholder="https://example.com/image.jpg"
                  value={courseImage}
                  onChange={(e) => setCourseImage(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button onClick={() => navigate("/trainer/courses")} variant="outline">
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    if (validateStep()) setStep("modules");
                  }}
                >
                  Next: Add Modules <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Modules */}
        {step === "modules" && (
          <Card>
            <CardHeader>
              <CardTitle>Course Modules</CardTitle>
              <CardDescription>
                Organize your course content into modules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {modules.map((module, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-border bg-muted/30"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor={`module-${index}`}>
                        Module {index + 1} Title
                      </Label>
                      <Input
                        id={`module-${index}`}
                        placeholder="e.g., Introduction to AI"
                        value={module.title}
                        onChange={(e) => updateModuleTitle(index, e.target.value)}
                      />
                    </div>
                    {modules.length > 1 && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeModule(index)}
                        className="mt-6"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}

              <Button onClick={addModule} variant="outline" className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Module
              </Button>

              <div className="flex justify-between gap-3 pt-4 border-t">
                <Button onClick={() => setStep("info")} variant="outline">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button
                  onClick={() => {
                    if (validateStep()) setStep("lessons");
                  }}
                >
                  Next: Add Lessons <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Lessons */}
        {step === "lessons" && (
          <div className="space-y-6">
            {/* Module Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {modules.map((module, index) => (
                <Button
                  key={index}
                  variant={activeModuleIndex === index ? "default" : "outline"}
                  onClick={() => setActiveModuleIndex(index)}
                  className="whitespace-nowrap"
                >
                  {module.title || `Module ${index + 1}`}
                  <Badge variant="secondary" className="ml-2">
                    {module.lessons.length}
                  </Badge>
                </Button>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>
                  {modules[activeModuleIndex]?.title || `Module ${activeModuleIndex + 1}`} - Lessons
                </CardTitle>
                <CardDescription>
                  Add lessons and upload videos for AI processing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {modules[activeModuleIndex]?.lessons.map((lesson, lessonIndex) => (
                  <div
                    key={lessonIndex}
                    className="p-4 rounded-lg border border-border bg-muted/30 space-y-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 grid grid-cols-2 gap-4">
                        <div className="col-span-2 space-y-2">
                          <Label>Lesson Title</Label>
                          <Input
                            placeholder="e.g., What is AI?"
                            value={lesson.title}
                            onChange={(e) =>
                              updateLesson(activeModuleIndex, lessonIndex, {
                                title: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Duration</Label>
                          <Input
                            placeholder="e.g., 45m"
                            value={lesson.duration}
                            onChange={(e) =>
                              updateLesson(activeModuleIndex, lessonIndex, {
                                duration: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Type</Label>
                          <select
                            value={lesson.type}
                            onChange={(e) =>
                              updateLesson(activeModuleIndex, lessonIndex, {
                                type: e.target.value as any,
                              })
                            }
                            className="w-full px-4 py-2 rounded-lg bg-background border border-border"
                          >
                            <option value="video">Video</option>
                            <option value="reading">Reading</option>
                            <option value="exercise">Exercise</option>
                            <option value="quiz">Quiz</option>
                          </select>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          removeLesson(activeModuleIndex, lessonIndex)
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Video Upload */}
                    {lesson.type === "video" && (
                      <div className="space-y-2">
                        <Label>Video File (AI processing will be automatic)</Label>
                        <div className="flex items-center gap-3">
                          <Input
                            type="file"
                            accept="video/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleVideoSelect(
                                  activeModuleIndex,
                                  lessonIndex,
                                  file
                                );
                              }
                            }}
                            className="flex-1"
                          />
                          {lesson.file && (
                            <Badge variant="outline" className="whitespace-nowrap">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              {lesson.file.name}
                            </Badge>
                          )}
                        </div>
                        {lesson.file && (
                          <p className="text-xs text-muted-foreground">
                            Video will be uploaded to Azure and processed with AI
                            (transcription + summary)
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                <Button
                  onClick={() => addLesson(activeModuleIndex)}
                  variant="outline"
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Lesson
                </Button>

                <div className="flex justify-between gap-3 pt-4 border-t">
                  <Button onClick={() => setStep("modules")} variant="outline">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button onClick={createCourse} disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Create & Publish Course
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 4: Processing */}
        {step === "processing" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 animate-pulse" />
                Processing Course
              </CardTitle>
              <CardDescription>
                Uploading videos and generating AI content...
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">{processingStatus}</p>
                <Progress value={50} className="h-2" />
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  This may take several minutes depending on the number and size
                  of videos. Please don't close this page.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Complete */}
        {step === "complete" && (
          <Card className="text-center">
            <CardContent className="pt-12 pb-12">
              <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Course Created Successfully!</h2>
              <p className="text-muted-foreground mb-6">
                Your course has been published and is now available to students
              </p>
              <Button onClick={() => navigate("/trainer/courses")}>
                View My Courses
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </TrainerLayout>
  );
};

export default CreateCourse;
