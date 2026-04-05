import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useListRecommendations, useGetRecommendationSummary } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowLeft, Star, Shirt, Palette, Watch } from "lucide-react";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  clothing: Shirt,
  makeup: Palette,
  accessories: Watch,
};

type CategoryFilter = "all" | "clothing" | "makeup" | "accessories";

export default function Recommendations() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const { data: recData, isLoading } = useListRecommendations(category !== "all" ? { category } : undefined);
  const { data: summary } = useGetRecommendationSummary();
  const recommendations = recData?.recommendations ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard">
            <button className="p-2 rounded-xl hover:bg-purple-50 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
          </Link>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E]">Style Recommendations</h1>
        </div>

        {/* Summary card */}
        {summary?.seasonType && (
          <div className="gradient-card rounded-3xl p-6 border border-purple-100 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl gradient-pill flex items-center justify-center shrink-0">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-[#1A1A2E] mb-1">
                  {summary.seasonType} · <span className="capitalize text-[#E91E8C]">{summary.undertone} undertone</span>
                </p>
                {summary.stylePersonality && (
                  <p className="text-gray-600 text-sm mb-3">{summary.stylePersonality}</p>
                )}
                {summary.topTip && (
                  <p className="text-sm text-gray-700 italic">"{summary.topTip}"</p>
                )}
                {summary.keyColors.length > 0 && (
                  <div className="flex gap-1.5 mt-3">
                    {summary.keyColors.slice(0, 8).map(hex => (
                      <div key={hex} className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Category filter */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {(["all", "clothing", "makeup", "accessories"] as CategoryFilter[]).map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium capitalize whitespace-nowrap transition-all ${
                category === cat
                  ? "gradient-cta text-white shadow-sm"
                  : "bg-white border border-purple-100 text-gray-600 hover:border-purple-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="bg-white rounded-2xl h-40 animate-pulse border border-purple-100" />)}
          </div>
        ) : recommendations.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-purple-100">
            <p className="text-gray-500 mb-4">No recommendations yet. Complete an analysis first!</p>
            <Link href="/quiz">
              <button className="gradient-cta text-white font-semibold px-6 py-3 rounded-full">
                Start Analysis
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {recommendations.map(rec => {
              const Icon = CATEGORY_ICONS[rec.category] ?? Star;
              return (
                <motion.div
                  key={rec.id}
                  whileHover={{ y: -2 }}
                  className="bg-white rounded-2xl p-5 border border-purple-100 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl gradient-lavender flex items-center justify-center shrink-0" style={{ background: "linear-gradient(135deg, #C9B8E8, #E8E0F5)" }}>
                      <Icon className="w-4 h-4 text-[#E91E8C]" />
                    </div>
                    <div>
                      <p className="font-bold text-[#1A1A2E] text-sm">{rec.title}</p>
                      <span className="text-xs capitalize text-[#E91E8C] font-medium">{rec.category}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{rec.description}</p>
                  <p className="text-xs text-gray-500 italic mb-3">💡 {rec.tip}</p>
                  <div className="flex gap-1.5">
                    {rec.colors.slice(0, 5).map(c => (
                      <div key={c.hex} title={c.name} className="w-6 h-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
