import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Upload, Camera, CheckCircle, XCircle, AlertCircle, Sparkles, ArrowLeft } from "lucide-react";
import { useCreateAnalysis } from "@workspace/api-client-react";
import { toast } from "sonner";

const GOOD_PHOTO_TIPS = [
  "Portrait shot, face clearly visible",
  "Natural daylight or bright indoor light",
  "Minimal makeup, no filters",
  "No glasses or accessories blocking face",
];

const BAD_PHOTO_TIPS = [
  "Far away or small face in frame",
  "Dark, backlit, or heavily shadowed",
  "Group photo or multiple people",
  "Heavy makeup, filter, or heavy flash",
];

export default function UploadPage() {
  const [, setLocation] = useLocation();
  const [preview, setPreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync: createAnalysis } = useCreateAnalysis();

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be smaller than 10MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const base64 = result.split(",")[1];
      setPreview(result);
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = async () => {
    if (!imageBase64 || !hasConsent) return;

    setIsUploading(true);
    try {
      const quizAnswers = JSON.parse(sessionStorage.getItem("quizAnswers") ?? "{}");

      sessionStorage.setItem("pendingImageBase64", imageBase64);
      sessionStorage.setItem("pendingQuizAnswers", JSON.stringify(quizAnswers));

      setLocation("/analyzing");
    } catch {
      toast.error("Failed to process image. Please try again.");
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="gradient-hero py-10 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg gradient-pill flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-[#1A1A2E]">HueSense AI</span>
          </div>
          <button
            onClick={() => setLocation("/quiz")}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to quiz
          </button>
          <h1 className="text-3xl font-extrabold text-[#1A1A2E] mb-2">
            Upload your selfie
          </h1>
          <p className="text-gray-600">A clear photo helps our AI give you the most accurate color analysis</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Good photos */}
          <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
            <div className="flex items-center gap-2 mb-3 text-green-700">
              <CheckCircle className="w-5 h-5" />
              <span className="font-semibold">Great photo checklist</span>
            </div>
            {GOOD_PHOTO_TIPS.map(tip => (
              <div key={tip} className="flex items-center gap-2 py-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                <span className="text-sm text-green-800">{tip}</span>
              </div>
            ))}
          </div>

          {/* Bad photos */}
          <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
            <div className="flex items-center gap-2 mb-3 text-red-600">
              <XCircle className="w-5 h-5" />
              <span className="font-semibold">Avoid these</span>
            </div>
            {BAD_PHOTO_TIPS.map(tip => (
              <div key={tip} className="flex items-center gap-2 py-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                <span className="text-sm text-red-700">{tip}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Upload zone */}
        {!preview ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-12 text-center cursor-pointer transition-all ${
              isDragOver
                ? "border-[#E91E8C] bg-pink-50"
                : "border-purple-200 hover:border-purple-400 hover:bg-purple-50"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-[#E91E8C]" />
            </div>
            <h3 className="text-lg font-bold text-[#1A1A2E] mb-2">
              {isDragOver ? "Drop it here!" : "Drag & drop your photo"}
            </h3>
            <p className="text-gray-500 mb-4">or click to browse your files</p>
            <p className="text-xs text-gray-400">JPG, PNG, HEIC up to 10MB</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center"
          >
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-48 h-48 object-cover rounded-full border-4 border-[#E91E8C] shadow-xl"
              />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-green-500 border-2 border-white flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-4 mb-3">Photo uploaded successfully</p>
            <button
              onClick={() => { setPreview(null); setImageBase64(null); }}
              className="text-xs text-[#E91E8C] hover:underline"
            >
              Choose a different photo
            </button>
          </motion.div>
        )}

        {/* Camera option */}
        <div className="flex justify-center mt-4">
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#E91E8C] transition-colors"
          >
            <Camera className="w-4 h-4" />
            Take a photo with camera
          </button>
        </div>

        {/* Privacy consent */}
        <div className="mt-8 bg-amber-50 rounded-2xl p-4 border border-amber-100">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-amber-800 mb-3">
                Your photo is sent securely to our AI for analysis and stored to display your results. We never share your image with third parties.
              </p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasConsent}
                  onChange={e => setHasConsent(e.target.checked)}
                  className="w-4 h-4 accent-[#E91E8C]"
                />
                <span className="text-sm font-medium text-amber-900">I understand and consent to uploading this image</span>
              </label>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="mt-6 flex justify-center">
          <motion.button
            onClick={handleSubmit}
            disabled={!preview || !hasConsent || isUploading}
            whileHover={preview && hasConsent ? { scale: 1.03 } : {}}
            whileTap={preview && hasConsent ? { scale: 0.97 } : {}}
            className={`px-10 py-4 rounded-full font-bold text-base transition-all ${
              preview && hasConsent && !isUploading
                ? "gradient-cta text-white shadow-lg hover:shadow-xl"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            {isUploading ? "Processing..." : "Accept and Analyze My Colors"}
          </motion.button>
        </div>

        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        <input ref={cameraInputRef} type="file" accept="image/*" capture="user" className="hidden" onChange={handleFileChange} />
      </div>
    </div>
  );
}
