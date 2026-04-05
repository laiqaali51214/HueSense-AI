import { useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useUser } from "@clerk/react";
import {
  useGetUserProfile,
  useListAnalyses,
  useListPalettes,
  useSyncUser,
} from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowRight, Sparkles, Wand2, Palette, Star, ChevronRight } from "lucide-react";

const SEASON_GRADIENT: Record<string, string> = {
  Spring: "from-orange-100 to-yellow-50",
  Summer: "from-blue-100 to-purple-50",
  Autumn: "from-orange-100 to-red-50",
  Winter: "from-blue-100 to-slate-50",
};

export default function Dashboard() {
  const { user } = useUser();
  const { mutateAsync: syncUser } = useSyncUser();
  const { data: profile } = useGetUserProfile();
  const { data: analysesData } = useListAnalyses({ limit: 3, offset: 0 });
  const { data: palettesData } = useListPalettes();

  useEffect(() => {
    if (user) {
      syncUser().catch(() => {});
    }
  }, [user?.id]);

  const recentAnalyses = analysesData?.analyses ?? [];
  const recentPalettes = (palettesData?.palettes ?? []).slice(0, 3);
  const season = profile?.seasonType;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-3xl p-7 mb-6 bg-gradient-to-br ${season ? (SEASON_GRADIENT[season] ?? "from-pink-50 to-purple-50") : "from-pink-50 to-purple-50"} border border-purple-100`}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#E91E8C] font-semibold text-sm mb-1">Welcome back</p>
              <h1 className="text-3xl font-extrabold text-[#1A1A2E] mb-2">
                {profile?.name ?? user?.firstName ?? "Friend"} ✨
              </h1>
              {season ? (
                <p className="text-gray-600">Your color season: <span className="font-bold text-[#E91E8C]">{season}</span></p>
              ) : (
                <p className="text-gray-600">Discover your perfect color palette</p>
              )}
            </div>
            <div className="w-14 h-14 rounded-2xl gradient-pill flex items-center justify-center shadow-lg">
              <Sparkles className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6">
            {[
              { label: "Analyses", value: profile?.totalAnalyses ?? 0 },
              { label: "Palettes", value: profile?.totalPalettes ?? 0 },
              { label: "Season", value: season ?? "—" },
            ].map(stat => (
              <div key={stat.label} className="bg-white/70 rounded-2xl p-3 text-center">
                <p className="text-xl font-extrabold text-[#1A1A2E]">{stat.value}</p>
                <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Link href="/quiz">
            <motion.div whileHover={{ y: -2 }} className="gradient-cta rounded-2xl p-5 cursor-pointer group">
              <Wand2 className="w-6 h-6 text-white mb-3" />
              <h3 className="text-white font-bold mb-1">New Analysis</h3>
              <p className="text-white/70 text-sm">Upload a photo to get your colors</p>
              <ArrowRight className="w-4 h-4 text-white/70 mt-3 group-hover:translate-x-1 transition-transform" />
            </motion.div>
          </Link>
          <Link href="/palettes">
            <motion.div whileHover={{ y: -2 }} className="gradient-card rounded-2xl p-5 border border-purple-100 cursor-pointer group">
              <Palette className="w-6 h-6 text-[#E91E8C] mb-3" />
              <h3 className="text-[#1A1A2E] font-bold mb-1">My Palettes</h3>
              <p className="text-gray-500 text-sm">View your saved color palettes</p>
              <ArrowRight className="w-4 h-4 text-[#E91E8C] mt-3 group-hover:translate-x-1 transition-transform" />
            </motion.div>
          </Link>
          <Link href="/recommendations">
            <motion.div whileHover={{ y: -2 }} className="gradient-card rounded-2xl p-5 border border-purple-100 cursor-pointer group">
              <Star className="w-6 h-6 text-[#E91E8C] mb-3" />
              <h3 className="text-[#1A1A2E] font-bold mb-1">Style Tips</h3>
              <p className="text-gray-500 text-sm">Personalized recommendations</p>
              <ArrowRight className="w-4 h-4 text-[#E91E8C] mt-3 group-hover:translate-x-1 transition-transform" />
            </motion.div>
          </Link>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#1A1A2E]">Recent Analyses</h2>
            <Link href="/analyses">
              <button className="text-sm text-[#E91E8C] hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-3 h-3" />
              </button>
            </Link>
          </div>
          {recentAnalyses.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-purple-100">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-3">
                <Wand2 className="w-6 h-6 text-[#E91E8C]" />
              </div>
              <p className="text-gray-600 font-medium mb-1">No analyses yet</p>
              <p className="text-gray-400 text-sm mb-4">Take your first color analysis to get started</p>
              <Link href="/quiz">
                <button className="gradient-cta text-white text-sm font-semibold px-5 py-2.5 rounded-full">Start Analysis</button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentAnalyses.map(analysis => (
                <Link key={analysis.id} href={`/results/${analysis.id}`}>
                  <motion.div
                    whileHover={{ x: 3 }}
                    className="bg-white rounded-2xl p-4 border border-purple-100 flex items-center justify-between cursor-pointer hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${SEASON_GRADIENT[analysis.seasonType] ?? "from-pink-100 to-purple-100"} flex items-center justify-center`}>
                        <span className="text-sm font-bold text-[#E91E8C]">{analysis.seasonType[0]}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-[#1A1A2E]">{analysis.seasonType} Analysis</p>
                        <p className="text-xs text-gray-400">
                          {new Date(analysis.createdAt).toLocaleDateString()} · {Math.round(analysis.confidence * 100)}% confidence
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        {analysis.colors.filter(c => c.category === "best").slice(0, 4).map(c => (
                          <div key={c.hex} className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: c.hex }} />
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

        {recentPalettes.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#1A1A2E]">Saved Palettes</h2>
              <Link href="/palettes">
                <button className="text-sm text-[#E91E8C] hover:underline flex items-center gap-1">
                  View all <ChevronRight className="w-3 h-3" />
                </button>
              </Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {recentPalettes.map(palette => (
                <Link key={palette.id} href={`/palettes/${palette.id}`}>
                  <motion.div whileHover={{ y: -2 }} className="bg-white rounded-2xl p-4 border border-purple-100 cursor-pointer hover:shadow-sm transition-shadow">
                    <div className="flex gap-1.5 mb-3">
                      {palette.colors.slice(0, 5).map(c => (
                        <div key={c.hex} className="flex-1 aspect-square rounded-lg" style={{ backgroundColor: c.hex }} />
                      ))}
                    </div>
                    <p className="font-semibold text-[#1A1A2E] text-sm truncate">{palette.name}</p>
                    <p className="text-xs text-gray-400">{palette.colors.length} colors</p>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
