import { useParams, Link } from "wouter";
import { useGetAnalysis } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";

export default function AnalysisDetail() {
  const params = useParams();
  const id = parseInt(params.id ?? "0", 10);
  const { data: analysis, isLoading } = useGetAnalysis(id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-white rounded-3xl border border-purple-100" />
            <div className="h-64 bg-white rounded-3xl border border-purple-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-500">Analysis not found.</p>
          <Link href="/analyses"><button className="text-[#E91E8C] mt-4">Back to Analyses</button></Link>
        </div>
      </div>
    );
  }

  const bestColors = analysis.colors.filter(c => c.category === "best");
  const neutralColors = analysis.colors.filter(c => c.category === "neutral");
  const avoidColors = analysis.colors.filter(c => c.category === "avoid");

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/analyses">
            <button className="p-2 rounded-xl hover:bg-purple-50 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
          </Link>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E]">{analysis.seasonType} Analysis</h1>
        </div>

        <div className="grid gap-5">
          <div className="gradient-card rounded-3xl p-6 border border-purple-100">
            <div className="grid grid-cols-3 gap-4 mb-4">
              {[
                { label: "Skin Tone", value: analysis.skinTone },
                { label: "Hair Color", value: analysis.hairColor },
                { label: "Eye Color", value: analysis.eyeColor },
              ].map(item => (
                <div key={item.label} className="bg-white rounded-xl p-3 text-center">
                  <p className="text-xs text-[#E91E8C] font-semibold uppercase mb-1">{item.label}</p>
                  <p className="text-sm font-semibold text-[#1A1A2E] capitalize">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span className="capitalize">{analysis.undertone} undertone</span>
              <span>·</span>
              <span>{Math.round(analysis.confidence * 100)}% confidence</span>
              <span>·</span>
              <span>{new Date(analysis.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-purple-100">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <h2 className="font-bold text-[#1A1A2E]">Best Colors ({bestColors.length + neutralColors.length})</h2>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {[...bestColors, ...neutralColors].map(color => (
                <div key={color.hex}>
                  <div className="aspect-square rounded-xl shadow-sm" style={{ backgroundColor: color.hex }} />
                  <p className="text-xs text-center text-gray-500 mt-1 truncate">{color.name}</p>
                  <p className="text-xs text-center text-gray-400 font-mono">{color.hex}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-purple-100">
            <div className="flex items-center gap-2 mb-4">
              <XCircle className="w-5 h-5 text-red-400" />
              <h2 className="font-bold text-[#1A1A2E]">Colors to Avoid</h2>
            </div>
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
          </div>
        </div>
      </div>
    </div>
  );
}
