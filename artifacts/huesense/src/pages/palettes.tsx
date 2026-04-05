import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useListPalettes, useDeletePalette } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Palette, Trash2, ArrowLeft, Plus } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function Palettes() {
  const { data, isLoading } = useListPalettes();
  const { mutateAsync: deletePalette } = useDeletePalette();
  const queryClient = useQueryClient();
  const palettes = data?.palettes ?? [];

  const handleDelete = async (id: number) => {
    try {
      await deletePalette({ id });
      queryClient.invalidateQueries({ queryKey: ["listPalettes"] });
      toast.success("Palette deleted");
    } catch {
      toast.error("Failed to delete palette");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <button className="p-2 rounded-xl hover:bg-purple-50 transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </button>
            </Link>
            <h1 className="text-2xl font-extrabold text-[#1A1A2E]">My Palettes</h1>
          </div>
          <Link href="/quiz">
            <button className="flex items-center gap-2 gradient-cta text-white text-sm font-semibold px-4 py-2.5 rounded-full">
              <Plus className="w-4 h-4" />
              New Analysis
            </button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-2xl h-40 animate-pulse border border-purple-100" />)}
          </div>
        ) : palettes.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-purple-100">
            <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-4">
              <Palette className="w-8 h-8 text-[#E91E8C]" />
            </div>
            <h3 className="text-xl font-bold text-[#1A1A2E] mb-2">No palettes yet</h3>
            <p className="text-gray-500 mb-6">Complete a color analysis to get your first palette</p>
            <Link href="/quiz">
              <button className="gradient-cta text-white font-semibold px-6 py-3 rounded-full">
                Start Analysis
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {palettes.map(palette => (
              <motion.div
                key={palette.id}
                whileHover={{ y: -2 }}
                className="bg-white rounded-2xl p-5 border border-purple-100 hover:shadow-sm transition-shadow group"
              >
                <div className="flex gap-1.5 mb-4">
                  {palette.colors.slice(0, 5).map(c => (
                    <div key={c.hex} className="flex-1 aspect-square rounded-xl shadow-sm" style={{ backgroundColor: c.hex }} />
                  ))}
                </div>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <Link href={`/palettes/${palette.id}`}>
                      <p className="font-bold text-[#1A1A2E] truncate hover:text-[#E91E8C] transition-colors cursor-pointer">{palette.name}</p>
                    </Link>
                    <p className="text-xs text-gray-400">{palette.colors.length} colors · {new Date(palette.createdAt).toLocaleDateString()}</p>
                    {palette.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {palette.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(palette.id)}
                    className="ml-2 p-1.5 rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
