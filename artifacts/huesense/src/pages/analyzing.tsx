import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useCreateAnalysis } from "@workspace/api-client-react";
import { useSyncUser } from "@workspace/api-client-react";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

const STAGES = [
  { id: "detect", label: "Our AI is analyzing your image", duration: 2000 },
  { id: "palette", label: "Building your color palette", duration: 2500 },
  { id: "rules", label: "Gathering your dos and don'ts", duration: 2000 },
  { id: "beauty", label: "Generating your beauty recommendations", duration: 2500 },
  { id: "style", label: "Finding the right inspiration for you", duration: 1500 },
];

export default function Analyzing() {
  const [, setLocation] = useLocation();
  const [currentStage, setCurrentStage] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [overallProgress, setOverallProgress] = useState(0);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [analysisId, setAnalysisId] = useState<number | null>(null);

  const { mutateAsync: syncUser } = useSyncUser();
  const { mutateAsync: createAnalysis } = useCreateAnalysis();

  useEffect(() => {
    const imageBase64 = sessionStorage.getItem("pendingImageBase64");
    if (imageBase64) {
      setImagePreview(`data:image/jpeg;base64,${imageBase64}`);
    } else {
      toast.error("No image found. Please upload a photo first.");
      setLocation("/upload");
      return;
    }

    if (hasStarted) return;
    setHasStarted(true);

    const runAnalysis = async () => {
      // Progress through the animation stages
      let totalElapsed = 0;
      const totalDuration = STAGES.reduce((acc, s) => acc + s.duration, 0);

      for (let i = 0; i < STAGES.length; i++) {
        setCurrentStage(i);
        setStageProgress(0);

        const stageStart = totalElapsed;
        const stageDuration = STAGES[i].duration;
        const startTime = Date.now();

        await new Promise<void>(resolve => {
          const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min((elapsed / stageDuration) * 100, 100);
            setStageProgress(progress);
            setOverallProgress(Math.min(((stageStart + elapsed) / totalDuration) * 100, 95));
            if (elapsed >= stageDuration) {
              clearInterval(interval);
              resolve();
            }
          }, 50);
        });

        totalElapsed += stageDuration;
      }

      // Actually run the analysis
      try {
        const quizAnswers = JSON.parse(sessionStorage.getItem("pendingQuizAnswers") ?? "{}");
        const imageBase64 = sessionStorage.getItem("pendingImageBase64");

        // Sync user first
        await syncUser();

        const analysis = await createAnalysis({
          data: {
            imageBase64: imageBase64 ?? undefined,
            quizAnswers,
          },
        });

        setOverallProgress(100);
        await new Promise(r => setTimeout(r, 500));

        sessionStorage.removeItem("pendingImageBase64");
        sessionStorage.removeItem("pendingQuizAnswers");

        setLocation(`/results/${analysis.id}`);
      } catch (err) {
        console.error(err);
        toast.error("Analysis failed. Please try again.");
        setLocation("/upload");
      }
    };

    runAnalysis();
  }, []);

  const completedStages = STAGES.slice(0, currentStage);
  const activeStage = STAGES[currentStage];

  return (
    <div className="min-h-screen gradient-hero flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-8 h-8 rounded-lg gradient-pill flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-[#1A1A2E]">HueSense AI</span>
        </div>

        <div className="flex gap-8 items-start">
          {/* Photo circle */}
          {imagePreview && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="shrink-0"
            >
              <div className="relative w-28 h-28">
                <img
                  src={imagePreview}
                  alt="Your photo"
                  className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-xl"
                />
                {/* Spinning ring */}
                <svg
                  className="absolute inset-0 w-28 h-28 -rotate-90"
                  viewBox="0 0 112 112"
                >
                  <circle
                    cx="56" cy="56" r="52"
                    fill="none"
                    stroke="#E8E0F5"
                    strokeWidth="4"
                  />
                  <motion.circle
                    cx="56" cy="56" r="52"
                    fill="none"
                    stroke="#E91E8C"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - overallProgress / 100)}`}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                </svg>
              </div>
              <p className="text-center text-sm font-semibold text-[#E91E8C] mt-2">
                {Math.round(overallProgress)}%
              </p>
            </motion.div>
          )}

          {/* Progress stages */}
          <div className="flex-1 space-y-4">
            {STAGES.map((stage, i) => {
              const isDone = i < currentStage;
              const isActive = i === currentStage;

              return (
                <div key={stage.id} className={`transition-all duration-300 ${i > currentStage ? "opacity-30" : ""}`}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      isDone ? "bg-[#E91E8C] border-[#E91E8C]" :
                      isActive ? "border-[#E91E8C] animate-pulse-soft" :
                      "border-gray-300"
                    }`}>
                      {isDone && (
                        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white fill-current">
                          <path d="M10 3L5 8L2 5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                        </svg>
                      )}
                    </div>
                    <span className={`text-sm font-medium ${isActive ? "text-[#1A1A2E]" : isDone ? "text-gray-500" : "text-gray-400"}`}>
                      {stage.label}
                    </span>
                  </div>
                  {isActive && (
                    <div className="ml-6">
                      <div className="h-1.5 bg-purple-100 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full gradient-pill rounded-full"
                          animate={{ width: `${stageProgress}%` }}
                          transition={{ duration: 0.1 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-10">
          This usually takes 5–10 seconds…
        </p>
      </div>
    </div>
  );
}
