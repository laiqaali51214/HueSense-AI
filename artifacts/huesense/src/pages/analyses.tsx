import { Link } from "wouter";
import { motion } from "framer-motion";
import { useListAnalyses } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Wand2, ChevronRight, ArrowLeft } from "lucide-react";

const SEASON_GRADIENT: Record<string, string> = {
  Spring: "from-orange-100 to-yellow-50",
  Summer: "from-blue-100 to-purple-50",
  Autumn: "from-orange-100 to-red-50",
  Winter: "from-blue-100 to-slate-50",
};

export default function Analyses() {
  const { data, isLoading } = useListAnalyses({ limit: 50, offset: 0 });
  const analyses = data?.analyses ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard">
            <button className="p-2 rounded-xl hover:bg-purple-50 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
          </Link>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E]">Analysis History</h1>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-purple-100 animate-pulse h-20" />
            ))}
          </div>
        ) : analyses.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-purple-100">
            <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-4">
              <Wand2 className="w-8 h-8 text-[#E91E8C]" />
            </div>
            <h3 className="text-xl font-bold text-[#1A1A2E] mb-2">No analyses yet</h3>
            <p className="text-gray-500 mb-6">Start your color journey with a photo analysis</p>
            <Link href="/quiz">
              <button className="gradient-cta text-white font-semibold px-6 py-3 rounded-full">
                Start Your First Analysis
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {analyses.map(analysis => (
              <Link key={analysis.id} href={`/results/${analysis.id}`}>
                <motion.div
                  whileHover={{ x: 3 }}
                  className="bg-white rounded-2xl p-5 border border-purple-100 flex items-center justify-between cursor-pointer hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${SEASON_GRADIENT[analysis.seasonType] ?? "from-pink-100 to-purple-100"} flex items-center justify-center`}>
                      <span className="text-lg font-bold text-[#E91E8C]">{analysis.seasonType[0]}</span>
                    </div>
                    <div>
                      <p className="font-bold text-[#1A1A2E]">{analysis.seasonType}</p>
                      <p className="text-xs text-gray-500 capitalize">
                        {analysis.undertone} undertone · {Math.round(analysis.confidence * 100)}% confidence
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(analysis.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      {analysis.colors.filter(c => c.category === "best").slice(0, 5).map(c => (
                        <div key={c.hex} className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: c.hex }} />
                      ))}
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
