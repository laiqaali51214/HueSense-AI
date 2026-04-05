import { Link } from "wouter";
import { Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 rounded-3xl gradient-pill flex items-center justify-center mx-auto mb-6 shadow-lg">
          <Sparkles className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-6xl font-extrabold text-[#1A1A2E] mb-3">404</h1>
        <h2 className="text-xl font-bold text-gray-700 mb-3">Page not found</h2>
        <p className="text-gray-500 mb-8">
          This page doesn't exist. Let's get you back to your color journey.
        </p>
        <Link href="/">
          <button className="gradient-cta text-white font-bold px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-shadow">
            Go Home
          </button>
        </Link>
      </div>
    </div>
  );
}
