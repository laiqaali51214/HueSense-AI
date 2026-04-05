import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useGetAnalysis, 
  getGetAnalysisQueryKey,
  useCreatePalette,
  CreatePaletteBody
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Save, Sparkles, AlertCircle, Info, Camera } from "lucide-react";

const paletteSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
});

export default function AnalysisDetail() {
  const [, params] = useRoute("/analyses/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: analysis, isLoading, isError } = useGetAnalysis(id, {
    query: { enabled: !!id, queryKey: getGetAnalysisQueryKey(id) }
  });

  const createPaletteMutation = useCreatePalette();

  const form = useForm<z.infer<typeof paletteSchema>>({
    resolver: zodResolver(paletteSchema),
    defaultValues: { name: "" },
  });

  if (isError) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Analysis not found</h2>
        <Button asChild><Link href="/analyses">Back to History</Link></Button>
      </div>
    );
  }

  if (isLoading || !analysis) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-32" />
        <div className="grid md:grid-cols-3 gap-8">
          <Skeleton className="h-[400px] w-full" />
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const bestColors = analysis.colors.filter(c => c.category === 'best');
  const neutralColors = analysis.colors.filter(c => c.category === 'neutral');
  const avoidColors = analysis.colors.filter(c => c.category === 'avoid');

  const handleSavePalette = (values: z.infer<typeof paletteSchema>) => {
    // Only save best and neutral colors
    const colorsToSave = analysis.colors.filter(c => c.category !== 'avoid');
    
    const payload: CreatePaletteBody = {
      name: values.name,
      description: `Generated from ${analysis.seasonType} analysis`,
      analysisId: analysis.id,
      colors: colorsToSave,
    };

    createPaletteMutation.mutate({ data: payload }, {
      onSuccess: (palette) => {
        toast({
          title: "Palette Saved",
          description: "Your color palette has been saved to your collection.",
        });
        setIsDialogOpen(false);
        setLocation(`/palettes/${palette.id}`);
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Error saving palette",
          description: err.message || "Failed to save palette.",
        });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="shrink-0">
          <Link href="/analyses"><ArrowLeft className="w-5 h-5" /></Link>
        </Button>
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Analysis Report</h1>
          <p className="text-muted-foreground">{format(new Date(analysis.createdAt), "MMMM d, yyyy")}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Photo and Details Column */}
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-square bg-muted flex items-center justify-center">
              {analysis.imageUrl ? (
                <img src={analysis.imageUrl} alt="Analyzed subject" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-12 h-12 text-muted-foreground opacity-20" />
              )}
            </div>
            <CardContent className="p-6">
              <h3 className="font-medium mb-4 text-sm text-muted-foreground uppercase tracking-wider">Detected Features</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Skin Tone</dt>
                  <dd className="font-medium">{analysis.skinTone}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Hair Color</dt>
                  <dd className="font-medium">{analysis.hairColor}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Eye Color</dt>
                  <dd className="font-medium">{analysis.eyeColor}</dd>
                </div>
                <div className="pt-3 border-t mt-3 flex justify-between items-center">
                  <dt className="text-muted-foreground">AI Confidence</dt>
                  <dd>
                    <Badge variant={analysis.confidence > 0.8 ? "default" : "secondary"}>
                      {(analysis.confidence * 100).toFixed(0)}%
                    </Badge>
                  </dd>
                </div>
              </dl>
              
              {analysis.notes && (
                <div className="mt-6 pt-4 border-t">
                  <h4 className="text-sm font-medium mb-2">Notes</h4>
                  <p className="text-sm text-muted-foreground italic">"{analysis.notes}"</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Results Column */}
        <div className="md:col-span-2 space-y-8">
          {/* Hero Result */}
          <Card className="bg-primary/5 border-primary/20 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 text-primary/10">
              <Sparkles className="w-48 h-48" />
            </div>
            <CardHeader className="pb-4 relative">
              <CardDescription className="text-primary font-medium tracking-wide uppercase">Your Seasonal Profile</CardDescription>
              <CardTitle className="text-5xl font-serif mt-2">{analysis.seasonType}</CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <p className="text-lg leading-relaxed mb-6">
                Based on your <span className="font-medium capitalize text-foreground">{analysis.undertone} undertone</span> and feature contrast, 
                you belong to the {analysis.seasonType} color family. You shine brightest in colors that share these characteristics.
              </p>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full sm:w-auto">
                    <Save className="w-4 h-4 mr-2" />
                    Save as Palette
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Save Color Palette</DialogTitle>
                    <DialogDescription>
                      Save your best and neutral colors to access them easily when shopping or styling.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSavePalette)} className="space-y-4 py-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Palette Name</FormLabel>
                            <FormControl>
                              <Input placeholder={`My ${analysis.seasonType} Palette`} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button type="submit" disabled={createPaletteMutation.isPending}>
                          {createPaletteMutation.isPending ? "Saving..." : "Save Palette"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          {/* Color Swatches */}
          <div className="space-y-8">
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-serif font-bold">Your Best Colors</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                These colors harmonize perfectly with your natural features. Wear them near your face for a radiant glow.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {bestColors.map((color, i) => (
                  <div key={i} className="group">
                    <div 
                      className="aspect-video rounded-xl shadow-sm border border-border/50 mb-2 transition-transform group-hover:scale-105"
                      style={{ backgroundColor: color.hex }}
                    />
                    <p className="text-sm font-medium">{color.name}</p>
                    <p className="text-xs text-muted-foreground uppercase font-mono">{color.hex}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2 mb-4">
                <Info className="w-5 h-5 text-secondary-foreground" />
                <h3 className="text-xl font-serif font-bold">Neutral Foundation</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Excellent core colors for wardrobe staples like coats, trousers, and accessories.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {neutralColors.map((color, i) => (
                  <div key={i} className="group">
                    <div 
                      className="aspect-square rounded-xl shadow-sm border border-border/50 mb-2 transition-transform group-hover:scale-105"
                      style={{ backgroundColor: color.hex }}
                    />
                    <p className="text-sm font-medium">{color.name}</p>
                    <p className="text-xs text-muted-foreground uppercase font-mono">{color.hex}</p>
                  </div>
                ))}
              </div>
            </section>

            {avoidColors.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <AlertCircle className="w-5 h-5 text-destructive" />
                  <h3 className="text-xl font-serif font-bold">Colors to Avoid</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  These shades may wash you out or clash with your undertones. Keep them away from your face if you must wear them.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {avoidColors.map((color, i) => (
                    <div key={i} className="group opacity-70 hover:opacity-100 transition-opacity">
                      <div 
                        className="h-12 rounded-lg border border-border/50 mb-2"
                        style={{ backgroundColor: color.hex }}
                      />
                      <p className="text-xs font-medium">{color.name}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}