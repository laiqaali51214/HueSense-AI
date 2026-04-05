import { useEffect, useState } from "react";
import { useUser } from "@clerk/react";
import { useGetUserProfile, useUpdateUserProfile } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { ArrowLeft, User, Save } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function Profile() {
  const { user } = useUser();
  const { data: profile, isLoading } = useGetUserProfile();
  const { mutateAsync: updateProfile } = useUpdateUserProfile();
  const queryClient = useQueryClient();
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({ name: "", gender: "", skinTone: "", hairColor: "", eyeColor: "" });

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name ?? "",
        gender: profile.gender ?? "",
        skinTone: profile.skinTone ?? "",
        hairColor: profile.hairColor ?? "",
        eyeColor: profile.eyeColor ?? "",
      });
    }
  }, [profile]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        data: {
          name: form.name || undefined,
          gender: form.gender || undefined,
          skinTone: form.skinTone || undefined,
          hairColor: form.hairColor || undefined,
          eyeColor: form.eyeColor || undefined,
        },
      });
      queryClient.invalidateQueries({ queryKey: ["getUserProfile"] });
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard">
            <button className="p-2 rounded-xl hover:bg-purple-50 transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
          </Link>
          <h1 className="text-2xl font-extrabold text-[#1A1A2E]">Profile</h1>
        </div>

        {/* Clerk user info */}
        <div className="gradient-card rounded-3xl p-6 border border-purple-100 mb-6">
          <div className="flex items-center gap-4">
            {user?.imageUrl ? (
              <img src={user.imageUrl} alt="" className="w-16 h-16 rounded-full border-3 border-white shadow-md" />
            ) : (
              <div className="w-16 h-16 rounded-full gradient-pill flex items-center justify-center shadow-md">
                <User className="w-8 h-8 text-white" />
              </div>
            )}
            <div>
              <p className="text-xl font-bold text-[#1A1A2E]">{user?.fullName ?? "User"}</p>
              <p className="text-gray-500 text-sm">{user?.emailAddresses[0]?.emailAddress}</p>
              {profile?.seasonType && (
                <span className="inline-block bg-pink-50 text-[#E91E8C] text-xs font-semibold px-3 py-1 rounded-full mt-1">
                  {profile.seasonType} Season
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Editable form */}
        <div className="bg-white rounded-3xl p-6 border border-purple-100">
          <h2 className="font-bold text-[#1A1A2E] mb-5">Color Profile</h2>
          <div className="space-y-4">
            {[
              { key: "name", label: "Display Name", placeholder: "Your name" },
              { key: "gender", label: "Gender", placeholder: "Female / Male / Prefer not to say" },
              { key: "skinTone", label: "Skin Tone", placeholder: "e.g. fair, medium, olive, deep" },
              { key: "hairColor", label: "Hair Color", placeholder: "e.g. blonde, brunette, black, red" },
              { key: "eyeColor", label: "Eye Color", placeholder: "e.g. blue, green, brown, hazel" },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">{field.label}</label>
                <input
                  type="text"
                  value={form[field.key as keyof typeof form]}
                  onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                  placeholder={field.placeholder}
                  className="w-full px-4 py-3 rounded-xl border border-purple-100 focus:outline-none focus:border-[#E91E8C] focus:ring-2 focus:ring-pink-100 text-sm transition-all"
                />
              </div>
            ))}
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="mt-6 flex items-center gap-2 gradient-cta text-white font-semibold px-6 py-3 rounded-full disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving…" : "Save Changes"}
          </button>
        </div>

        {/* Stats */}
        {profile && (
          <div className="mt-5 grid grid-cols-2 gap-4">
            {[
              { label: "Total Analyses", value: profile.totalAnalyses },
              { label: "Saved Palettes", value: profile.totalPalettes },
            ].map(stat => (
              <div key={stat.label} className="bg-white rounded-2xl p-4 text-center border border-purple-100">
                <p className="text-2xl font-extrabold text-[#E91E8C]">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
