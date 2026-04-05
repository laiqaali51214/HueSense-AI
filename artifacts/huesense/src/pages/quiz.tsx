import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";

interface QuizAnswers {
  gender?: string;
  goals?: string[];
  challenges?: string[];
  perceivedSeason?: string;
}

const SEASON_PALETTES = [
  {
    id: "Spring",
    label: "Spring",
    description: "Warm, bright & fresh",
    colors: ["#FF6B6B", "#FFB347", "#90EE90", "#FFD700", "#FFA07A"],
  },
  {
    id: "Summer",
    label: "Summer",
    description: "Cool, soft & muted",
    colors: ["#B0C4DE", "#DDA0DD", "#C9A9C0", "#E6B8D0", "#9DB8C2"],
  },
  {
    id: "Autumn",
    label: "Autumn",
    description: "Warm, earthy & rich",
    colors: ["#8B4513", "#D2691E", "#B8860B", "#556B2F", "#CD853F"],
  },
  {
    id: "Winter",
    label: "Winter",
    description: "Cool, bold & dramatic",
    colors: ["#000080", "#DC143C", "#8B008B", "#006400", "#2F4F4F"],
  },
];

const GOALS = [
  "Discover my best colors",
  "Stop wasting money on wrong clothes",
  "Understand why colors suit me",
  "Feel more confident in what I wear",
];

const CHALLENGES = [
  "I don't know which colors suit me",
  "I can't mix and match outfits",
  "Colors make me look washed out",
  "Colors don't flatter my complexion",
];

export default function Quiz() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({
    goals: [],
    challenges: [],
  });

  const steps = [
    {
      title: "How do you identify?",
      subtitle: "Help us personalize your experience",
    },
    {
      title: "What do you hope to get out of this?",
      subtitle: "Select all that apply",
    },
    {
      title: "What's most challenging for you?",
      subtitle: "Select all that apply",
    },
    {
      title: "Which palette feels most like you?",
      subtitle: "Pick the season you're drawn to",
    },
  ];

  const toggleMulti = (field: "goals" | "challenges", value: string) => {
    const current = answers[field] ?? [];
    setAnswers(prev => ({
      ...prev,
      [field]: current.includes(value) ? current.filter(v => v !== value) : [...current, value],
    }));
  };

  const canNext = () => {
    switch (step) {
      case 0: return !!answers.gender;
      case 1: return (answers.goals?.length ?? 0) > 0;
      case 2: return (answers.challenges?.length ?? 0) > 0;
      case 3: return !!answers.perceivedSeason;
      default: return false;
    }
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(s => s + 1);
    } else {
      sessionStorage.setItem("quizAnswers", JSON.stringify(answers));
      setLocation("/upload");
    }
  };

  const progressWidth = ((step + 1) / 4) * 100;

  return (
    <div className="min-h-screen gradient-hero flex flex-col">
      {/* Header */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg gradient-pill flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-[#1A1A2E]">HueSense AI</span>
      </div>

      {/* Progress */}
      <div className="px-6 mb-2">
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>Step {step + 1} of 4</span>
          <span>{Math.round(progressWidth)}%</span>
        </div>
        <div className="h-2 bg-purple-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full gradient-pill rounded-full"
            animate={{ width: `${progressWidth}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="flex-1 flex items-start justify-center px-6 pt-8 pb-12">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-3xl font-extrabold text-[#1A1A2E] mb-2">{steps[step].title}</h2>
              <p className="text-gray-500 mb-8">{steps[step].subtitle}</p>

              {/* Step 0: Gender */}
              {step === 0 && (
                <div className="grid grid-cols-3 gap-4">
                  {["Female", "Male", "Prefer not to say"].map(opt => (
                    <button
                      key={opt}
                      onClick={() => setAnswers(prev => ({ ...prev, gender: opt }))}
                      className={`p-4 rounded-2xl border-2 text-sm font-semibold transition-all ${
                        answers.gender === opt
                          ? "border-[#E91E8C] bg-pink-50 text-[#E91E8C]"
                          : "border-purple-100 bg-white text-gray-700 hover:border-purple-300"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {/* Step 1: Goals */}
              {step === 1 && (
                <div className="space-y-3">
                  {GOALS.map(goal => {
                    const selected = answers.goals?.includes(goal);
                    return (
                      <button
                        key={goal}
                        onClick={() => toggleMulti("goals", goal)}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left font-medium transition-all ${
                          selected
                            ? "border-[#E91E8C] bg-pink-50 text-[#E91E8C]"
                            : "border-purple-100 bg-white text-gray-700 hover:border-purple-300"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? "border-[#E91E8C] bg-[#E91E8C]" : "border-gray-300"
                        }`}>
                          {selected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        {goal}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Step 2: Challenges */}
              {step === 2 && (
                <div className="space-y-3">
                  {CHALLENGES.map(challenge => {
                    const selected = answers.challenges?.includes(challenge);
                    return (
                      <button
                        key={challenge}
                        onClick={() => toggleMulti("challenges", challenge)}
                        className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left font-medium transition-all ${
                          selected
                            ? "border-[#E91E8C] bg-pink-50 text-[#E91E8C]"
                            : "border-purple-100 bg-white text-gray-700 hover:border-purple-300"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? "border-[#E91E8C] bg-[#E91E8C]" : "border-gray-300"
                        }`}>
                          {selected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        {challenge}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Step 3: Season selection */}
              {step === 3 && (
                <div className="grid grid-cols-2 gap-4">
                  {SEASON_PALETTES.map(season => {
                    const selected = answers.perceivedSeason === season.id;
                    return (
                      <button
                        key={season.id}
                        onClick={() => setAnswers(prev => ({ ...prev, perceivedSeason: season.id }))}
                        className={`p-4 rounded-2xl border-2 text-left transition-all ${
                          selected
                            ? "border-[#E91E8C] bg-pink-50"
                            : "border-purple-100 bg-white hover:border-purple-300"
                        }`}
                      >
                        <div className="flex gap-1.5 mb-3">
                          {season.colors.map(c => (
                            <div key={c} className="flex-1 aspect-square rounded-lg" style={{ backgroundColor: c }} />
                          ))}
                        </div>
                        <p className={`font-bold text-sm ${selected ? "text-[#E91E8C]" : "text-[#1A1A2E]"}`}>{season.label}</p>
                        <p className="text-xs text-gray-500">{season.description}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-10">
            <button
              onClick={() => step > 0 ? setStep(s => s - 1) : setLocation("/")}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-700 font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <motion.button
              onClick={handleNext}
              disabled={!canNext()}
              whileHover={canNext() ? { scale: 1.03 } : {}}
              whileTap={canNext() ? { scale: 0.97 } : {}}
              className={`flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-sm transition-all ${
                canNext()
                  ? "gradient-cta text-white shadow-md hover:shadow-lg"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              }`}
            >
              {step === 3 ? "Upload My Photo" : "Next"}
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
