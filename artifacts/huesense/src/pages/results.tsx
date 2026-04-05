import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useGetAnalysis } from "@workspace/api-client-react";
import { Download, Save, Share2, ArrowLeft, Sparkles, CheckCircle, XCircle } from "lucide-react";
import { Link } from "wouter";

const SEASON_INFO: Record<string, { description: string; personality: string; tip: string; gradient: string }> = {
  Spring: {
    description: "Warm, clear & bright",
    personality: "Fresh, vibrant, and energetic",
    tip: "Wear warm, bright colors that mirror the energy of spring blooms.",
    gradient: "from-orange-50 via-pink-50 to-yellow-50",
  },
  Summer: {
    description: "Cool, soft & muted",
    personality: "Soft, elegant, and refined",
    tip: "Opt for muted, cool tones that complement your natural softness.",
    gradient: "from-blue-50 via-purple-50 to-pink-50",
  },
  Autumn: {
    description: "Warm, deep & earthy",
    personality: "Warm, earthy, and rich",
    tip: "Embrace rich earth tones — terracotta, forest green, and deep gold.",
    gradient: "from-orange-50 via-amber-50 to-red-50",
  },
  Winter: {
    description: "Cool, clear & dramatic",
    personality: "Bold, dramatic, and striking",
    tip: "Go bold with high contrast — black, white, and jewel tones are your power palette.",
    gradient: "from-blue-50 via-purple-50 to-slate-50",
  },
};

export default function Results() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const id = parseInt(params.id ?? "0", 10);

  const { data: analysis, isLoading, error } = useGetAnalysis(id);

  if (isLoading) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full gradient-pill mx-auto mb-4 flex items-center justify-center animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600">Loading your results…</p>
        </div>
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Could not load your analysis results.</p>
          <button onClick={() => setLocation("/dashboard")} className="text-[#E91E8C] hover:underline">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const info = SEASON_INFO[analysis.seasonType] ?? SEASON_INFO.Summer;
  const bestColors = analysis.colors.filter(c => c.category === "best");
  const neutralColors = analysis.colors.filter(c => c.category === "neutral");
  const avoidColors = analysis.colors.filter(c => c.category === "avoid");

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className={`bg-gradient-to-br ${info.gradient} py-12 px-6`}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg gradient-pill flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-[#1A1A2E]">HueSense AI</span>
            </div>
            <Link href="/dashboard">
              <button className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm transition-colors">
                <ArrowLeft className="w-4 h-4" />
                Dashboard
              </button>
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <p className="text-[#E91E8C] font-semibold mb-2">Your Color Season</p>
            <h1 className="text-5xl font-extrabold text-[#1A1A2E] mb-3">
              You are a {analysis.seasonType}
            </h1>
            <p className="text-xl text-gray-600 mb-2">{info.description}</p>
            <p className="text-gray-500 italic max-w-xl mx-auto">{info.personality}</p>

            {/* Confidence badge */}
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 mt-4 text-sm shadow-sm">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-gray-700">
                {Math.round(analysis.confidence * 100)}% confidence
              </span>
              <span className="text-gray-400">·</span>
              <span className="text-gray-500 capitalize">{analysis.undertone} undertone</span>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Your coloring */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-xl font-bold text-[#1A1A2E] mb-4">Your Coloring</h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Skin Tone", value: analysis.skinTone },
              { label: "Hair Color", value: analysis.hairColor },
              { label: "Eye Color", value: analysis.eyeColor },
            ].map(item => (
              <div key={item.label} className="gradient-card rounded-2xl p-4 text-center border border-purple-100">
                <p className="text-xs text-[#E91E8C] font-semibold uppercase tracking-wide mb-1">{item.label}</p>
                <p className="font-semibold text-[#1A1A2E] capitalize text-sm">{item.value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Best colors */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <h2 className="text-xl font-bold text-[#1A1A2E]">Your Best Colors</h2>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {[...bestColors, ...neutralColors].map(color => (
              <div key={color.hex} className="group">
                <div
                  className="aspect-square rounded-xl shadow-sm border border-white group-hover:scale-105 transition-transform"
                  style={{ backgroundColor: color.hex }}
                />
                <p className="text-xs text-center text-gray-600 mt-1 truncate">{color.name}</p>
                <p className="text-xs text-center text-gray-400 font-mono">{color.hex}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Avoid colors */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="flex items-center gap-2 mb-4">
            <XCircle className="w-5 h-5 text-red-400" />
            <h2 className="text-xl font-bold text-[#1A1A2E]">Colors to Avoid</h2>
          </div>
          <p className="text-sm text-gray-500 mb-4">These colors can clash with your natural coloring</p>
          <div className="grid grid-cols-3 gap-3">
            {avoidColors.map(color => (
              <div key={color.hex} className="flex items-center gap-3 bg-red-50 rounded-xl p-3 border border-red-100">
                <div className="w-8 h-8 rounded-lg shrink-0 opacity-70" style={{ backgroundColor: color.hex }} />
                <div>
                  <p className="text-sm font-medium text-gray-700">{color.name}</p>
                  <p className="text-xs text-gray-400 font-mono">{color.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Top styling tip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="gradient-card rounded-2xl p-6 border border-purple-100"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl gradient-pill flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-[#1A1A2E] mb-1">Your Top Style Tip</p>
              <p className="text-gray-600">{info.tip}</p>
            </div>
          </div>
        </motion.div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 justify-center pt-4 pb-8">
          <Link href="/dashboard">
            <button className="gradient-cta text-white font-bold px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all">
              Save to My Profile
            </button>
          </Link>
          <button className="flex items-center gap-2 border-2 border-purple-200 text-[#1A1A2E] font-semibold px-6 py-3.5 rounded-full hover:border-[#E91E8C] transition-colors">
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <Link href="/recommendations">
            <button className="flex items-center gap-2 bg-purple-50 text-[#1A1A2E] font-semibold px-6 py-3.5 rounded-full hover:bg-purple-100 transition-colors border border-purple-200">
              View Recommendations
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
