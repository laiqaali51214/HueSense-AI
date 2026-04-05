import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Palette, Camera } from "lucide-react";

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  if (isLoading || isAuthenticated) return null;

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-secondary/20 to-primary/10 -z-10" />
        
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-accent/10 rounded-full blur-3xl -z-10" />
        
        <div className="container px-4 md:px-6 flex flex-col items-center text-center space-y-8">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary">
            <Sparkles className="mr-2 h-4 w-4" />
            AI-Powered Personal Styling
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold tracking-tight max-w-4xl text-foreground">
            Discover your true colors. <br className="hidden md:inline" />
            <span className="text-primary italic">Elevate your style.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl">
            HueSense uses advanced AI to analyze your features and determine your perfect seasonal color palette. 
            Stop guessing and start wearing the colors that make you glow.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button size="lg" asChild className="text-base h-12 px-8">
              <Link href="/register">
                Start Your Consultation <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-base h-12 px-8">
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-card">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-serif font-bold mb-4">The Consultation Process</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A sophisticated analysis of your unique features in three simple steps.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                <Camera className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">1. Upload Photo</h3>
              <p className="text-muted-foreground">
                Provide a clear, well-lit photo of your face. Natural lighting works best for accurate analysis.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center text-secondary-foreground mb-2">
                <Sparkles className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">2. AI Analysis</h3>
              <p className="text-muted-foreground">
                Our AI examines your skin tone, hair color, and eye color to determine your seasonal profile and undertones.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center text-accent-foreground mb-2">
                <Palette className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">3. Discover Your Palette</h3>
              <p className="text-muted-foreground">
                Receive your curated color swatches, organized by your best shades, neutrals, and colors to avoid.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-8 border-t border-border/40 bg-background text-center text-muted-foreground text-sm">
        <p>© {new Date().getFullYear()} HueSense AI. All rights reserved.</p>
      </footer>
    </div>
  );
}