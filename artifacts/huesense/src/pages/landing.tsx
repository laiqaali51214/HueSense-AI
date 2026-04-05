import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Star, Check, Upload, Wand2, Palette } from "lucide-react";

const TESTIMONIALS = [
  { name: "Sofia R.", text: "I finally understand why certain colors make me look tired. HueSense changed everything!", season: "Warm Autumn" },
  { name: "Maya K.", text: "The analysis was spot-on. My wardrobe is so much more cohesive now.", season: "Cool Summer" },
  { name: "Priya M.", text: "I used to dread shopping. Now I know exactly what to look for!", season: "True Spring" },
];

const STEPS = [
  { icon: Upload, title: "Upload a Selfie", description: "Take a clear photo in natural light", color: "from-pink-100 to-pink-200" },
  { icon: Wand2, title: "AI Analyzes You", description: "GPT-4o reads your coloring in seconds", color: "from-purple-100 to-purple-200" },
  { icon: Palette, title: "Discover Your Colors", description: "Get your season, palette & style guide", color: "from-blue-100 to-purple-100" },
];

const SEASON_COLORS = {
  Spring: ["#FF6B6B", "#FFB347", "#90EE90", "#FFD700", "#FFA07A"],
  Summer: ["#B0C4DE", "#DDA0DD", "#C9A9C0", "#E6B8D0", "#9DB8C2"],
  Autumn: ["#8B4513", "#D2691E", "#B8860B", "#556B2F", "#CD853F"],
  Winter: ["#000080", "#DC143C", "#8B008B", "#006400", "#2F4F4F"],
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-purple-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-pill flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-xl text-[#1A1A2E]">HueSense AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <button className="text-sm font-medium text-gray-600 hover:text-[#E91E8C] transition-colors px-4 py-2">
                Sign In
              </button>
            </Link>
            <Link href="/sign-up">
              <button className="gradient-cta text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:opacity-90 transition-opacity">
                Get Started Free
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="gradient-hero pt-20 pb-24 px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm rounded-full px-4 py-2 text-sm text-[#E91E8C] font-medium mb-6 border border-pink-200">
            <Sparkles className="w-4 h-4" />
            AI-Powered Color Analysis
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-[#1A1A2E] leading-tight mb-6">
            Discover the Colors
            <br />
            <span className="text-transparent bg-clip-text gradient-pill">
              Made for You
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload a photo. Our AI analyzes your skin tone, hair, and eye color to reveal your seasonal palette — and what to wear to look your absolute best.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/sign-up">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className="gradient-cta text-white font-bold text-lg px-10 py-4 rounded-full shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
              >
                Start My Color Analysis
                <ArrowRight className="w-5 h-5" />
              </motion.button>
            </Link>
            <p className="text-sm text-gray-500">Free • No credit card required</p>
          </div>
        </motion.div>

        {/* Season palette preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="max-w-3xl mx-auto mt-14 grid grid-cols-4 gap-4"
        >
          {Object.entries(SEASON_COLORS).map(([season, colors]) => (
            <div key={season} className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-sm border border-white">
              <p className="text-xs font-semibold text-gray-500 mb-2 text-center">{season}</p>
              <div className="flex gap-1">
                {colors.map(color => (
                  <div key={color} className="flex-1 aspect-square rounded-lg shadow-sm" style={{ backgroundColor: color }} />
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-[#1A1A2E] mb-3">How It Works</h2>
            <p className="text-gray-500 text-lg">Three steps to your perfect palette</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} mx-auto mb-4 flex items-center justify-center`}>
                  <step.icon className="w-8 h-8 text-[#E91E8C]" />
                </div>
                <div className="w-8 h-8 rounded-full gradient-pill text-white font-bold text-sm flex items-center justify-center mx-auto mb-3">
                  {i + 1}
                </div>
                <h3 className="text-lg font-bold text-[#1A1A2E] mb-2">{step.title}</h3>
                <p className="text-gray-500">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 gradient-hero">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-[#1A1A2E] mb-3">Everything You Get</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              "Your seasonal color type (Spring, Summer, Autumn, or Winter)",
              "Personalized color palette with 12–16 hex codes",
              "Colors to avoid — no more accidental fashion mistakes",
              "Clothing recommendations tailored to your season",
              "Makeup guidance: foundation undertone, blush, lip & eye colors",
              "Accessory recommendations: metals, bags, and shoes",
              "Permanent palette you can save and revisit anytime",
              "Style personality description and top tips",
            ].map(feature => (
              <div key={feature} className="flex items-start gap-3 bg-white/80 rounded-xl p-4 shadow-sm">
                <Check className="w-5 h-5 text-[#E91E8C] mt-0.5 shrink-0" />
                <span className="text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-[#1A1A2E] mb-3">Loved by Real People</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <motion.div
                key={t.name}
                whileHover={{ y: -4 }}
                className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100"
              >
                <div className="flex text-yellow-400 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-gray-700 mb-4 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full gradient-pill flex items-center justify-center text-white text-xs font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1A1A2E]">{t.name}</p>
                    <p className="text-xs text-[#E91E8C]">{t.season}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 gradient-cta text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-extrabold text-white mb-4">
            Ready to discover your colors?
          </h2>
          <p className="text-purple-200 text-lg mb-8">
            Join thousands who've transformed their style with AI-powered color analysis.
          </p>
          <Link href="/sign-up">
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="bg-white text-[#1A1A2E] font-bold text-lg px-10 py-4 rounded-full shadow-lg hover:shadow-xl transition-all inline-flex items-center gap-2"
            >
              Start Free Analysis
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1A1A2E] text-white py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-md gradient-pill flex items-center justify-center">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          <span className="font-bold">HueSense AI</span>
        </div>
        <p className="text-gray-500 text-sm">© 2026 HueSense AI. Discover the colors made for you.</p>
      </footer>
    </div>
  );
}
