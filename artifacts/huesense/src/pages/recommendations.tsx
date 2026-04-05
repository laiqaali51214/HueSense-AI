import { useState } from "react";
import { 
  useListRecommendations, 
  getListRecommendationsQueryKey,
  useGetRecommendationSummary,
  getGetRecommendationSummaryQueryKey,
  ListRecommendationsCategory
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Shirt, Scissors, Watch, Sparkles, BookOpen } from "lucide-react";

export default function Recommendations() {
  const [category, setCategory] = useState<ListRecommendationsCategory>(ListRecommendationsCategory.all);

  const { data: summary, isLoading: isLoadingSummary } = useGetRecommendationSummary({
    query: { queryKey: getGetRecommendationSummaryQueryKey() }
  });

  const { data: recData, isLoading: isLoadingRecs } = useListRecommendations(
    { category: category !== 'all' ? category : undefined },
    { query: { queryKey: getListRecommendationsQueryKey({ category: category !== 'all' ? category : undefined }) } }
  );

  const getCategoryIcon = (cat: string) => {
    switch(cat) {
      case 'clothing': return <Shirt className="w-5 h-5 text-primary" />;
      case 'makeup': return <Scissors className="w-5 h-5 text-secondary-foreground" />;
      case 'accessories': return <Watch className="w-5 h-5 text-accent-foreground" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">Style Recommendations</h1>
        <p className="text-muted-foreground mt-1">Curated styling advice based on your color profile</p>
      </div>

      {/* Style Profile Summary */}
      {isLoadingSummary ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : summary?.seasonType ? (
        <Card className="bg-primary/5 border-primary/20 overflow-hidden relative">
          <div className="absolute right-0 top-0 w-1/3 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
          <CardContent className="p-8 md:p-10 relative z-10">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="flex-1 space-y-4">
                <div className="inline-flex items-center gap-2 bg-background/80 backdrop-blur px-3 py-1.5 rounded-full border shadow-sm text-sm font-medium">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Your Style Persona
                </div>
                
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                  The {summary.seasonType} Aesthetic
                </h2>
                
                {summary.stylePersonality && (
                  <p className="text-lg leading-relaxed text-muted-foreground max-w-2xl">
                    {summary.stylePersonality}
                  </p>
                )}
              </div>
              
              <div className="shrink-0 w-full md:w-auto bg-background/80 backdrop-blur rounded-xl p-6 border shadow-sm space-y-4">
                <h3 className="font-serif font-bold flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" /> The Golden Rule
                </h3>
                <p className="text-sm italic text-muted-foreground max-w-[250px]">
                  "{summary.topTip}"
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-muted/50 border-dashed">
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Complete a color analysis to see your personalized style summary.</p>
          </CardContent>
        </Card>
      )}

      {/* Recommendations List */}
      <div className="space-y-6">
        <Tabs value={category} onValueChange={(v) => setCategory(v as ListRecommendationsCategory)} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full md:w-auto md:inline-grid">
            <TabsTrigger value="all">All Advice</TabsTrigger>
            <TabsTrigger value="clothing">Wardrobe</TabsTrigger>
            <TabsTrigger value="makeup">Beauty</TabsTrigger>
            <TabsTrigger value="accessories">Accessories</TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoadingRecs ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-64 w-full rounded-xl" />
            ))}
          </div>
        ) : recData?.recommendations && recData.recommendations.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-6">
            {recData.recommendations.map((rec) => (
              <Card key={rec.id} className="overflow-hidden flex flex-col hover:border-primary/50 transition-colors shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="p-2 rounded-lg bg-muted inline-flex">
                      {getCategoryIcon(rec.category)}
                    </div>
                    <span className="text-xs uppercase tracking-wider font-bold text-muted-foreground">
                      {rec.category}
                    </span>
                  </div>
                  <CardTitle className="text-xl font-serif leading-snug">{rec.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 space-y-6">
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {rec.description}
                  </p>
                  
                  {rec.colors && rec.colors.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Key Colors</p>
                      <div className="flex flex-wrap gap-2">
                        {rec.colors.map((color, i) => (
                          <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-full pr-3 pl-1 py-1 border border-border/50">
                            <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: color.hex }} />
                            <span className="text-xs font-medium">{color.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
                {rec.tip && (
                  <div className="p-4 bg-muted/30 border-t mt-auto">
                    <p className="text-sm italic flex gap-2">
                      <strong className="not-italic text-primary">Pro Tip:</strong> {rec.tip}
                    </p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 border rounded-xl bg-muted/10 border-dashed">
            <h3 className="text-lg font-medium mb-2">No recommendations found</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              We don't have styling advice for this category yet. Check back later or complete an analysis to get personalized tips.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}