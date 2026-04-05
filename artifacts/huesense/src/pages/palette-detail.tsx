import { useParams, Link } from "wouter";
import { useGetPalette } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowLeft } from "lucide-react";

export default function PaletteDetail() {
  const params = useParams();
  const id = parseInt(params.id ?? "0", 10);
  const { data: palette, isLoading } = useGetPalette(id);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-48 bg-white rounded-3xl border border-purple-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!palette) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-500">Palette not found.</p>
          <Link href="/palettes"><button className="text-[#E91E8C] mt-4">Back to Palettes</button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/palettes">
            <button className="p-2 rounded-xl hover:bg-purple-50 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
          </Link>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E]">{palette.name}</h1>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-purple-100 mb-6">
          <div className="flex gap-2 mb-6">
            {palette.colors.slice(0, 8).map(c => (
              <div key={c.hex} className="flex-1 aspect-square rounded-xl shadow-sm" style={{ backgroundColor: c.hex }} />
            ))}
          </div>
          {palette.description && (
            <p className="text-gray-600 mb-3">{palette.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>{palette.colors.length} colors</span>
            <span>·</span>
            <span>Created {new Date(palette.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {palette.colors.map(color => (
            <div key={color.hex} className="bg-white rounded-2xl p-4 border border-purple-100">
              <div className="aspect-square rounded-xl mb-3 shadow-sm" style={{ backgroundColor: color.hex }} />
              <p className="text-sm font-semibold text-[#1A1A2E]">{color.name}</p>
              <p className="text-xs text-gray-400 font-mono">{color.hex}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
                color.category === "best" ? "bg-green-50 text-green-600" :
                color.category === "avoid" ? "bg-red-50 text-red-500" :
                "bg-purple-50 text-purple-600"
              }`}>
                {color.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
