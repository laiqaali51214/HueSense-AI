import { Link } from "wouter";
import { format } from "date-fns";
import { useListAnalyses, getListAnalysesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Camera, ArrowRight, Calendar } from "lucide-react";

export default function Analyses() {
  const { data, isLoading } = useListAnalyses(undefined, {
    query: { queryKey: getListAnalysesQueryKey() }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">My Analyses</h1>
          <p className="text-muted-foreground mt-1">History of your color consultations</p>
        </div>
        <Button asChild className="shrink-0 gap-2">
          <Link href="/analyze">
            <Camera className="w-4 h-4" />
            New Analysis
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : data?.analyses && data.analyses.length > 0 ? (
        <div className="grid gap-4">
          {data.analyses.map((analysis) => (
            <Card key={analysis.id} className="overflow-hidden hover:shadow-md transition-shadow group">
              <div className="flex flex-col sm:flex-row">
                <div className="sm:w-48 h-32 sm:h-auto bg-muted flex items-center justify-center relative shrink-0">
                  {analysis.imageUrl ? (
                    <img src={analysis.imageUrl} alt="Analysis photo" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-8 h-8 text-muted-foreground opacity-30" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/90 sm:to-background hidden sm:block" />
                </div>
                
                <CardContent className="flex-1 p-6 flex flex-col justify-center">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(analysis.createdAt), "MMMM d, yyyy")}
                      </div>
                      <h2 className="text-2xl font-serif font-bold flex items-center gap-2">
                        {analysis.seasonType}
                        <Sparkles className="w-4 h-4 text-primary" />
                      </h2>
                      <p className="capitalize text-muted-foreground">
                        {analysis.undertone} undertone • {(analysis.confidence * 100).toFixed(0)}% match
                      </p>
                    </div>
                    
                    <div className="flex flex-col sm:items-end gap-4">
                      <div className="flex gap-1">
                        {analysis.colors.slice(0, 5).map((color, i) => (
                          <div 
                            key={i} 
                            className="w-8 h-8 rounded-full border border-border shadow-sm" 
                            style={{ backgroundColor: color.hex }}
                            title={color.name}
                          />
                        ))}
                      </div>
                      <Button asChild variant="secondary" className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors w-full sm:w-auto">
                        <Link href={`/analyses/${analysis.id}`}>
                          View Report <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed bg-muted/30">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Camera className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-serif font-bold mb-2">No analyses yet</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              Upload a photo to discover your true seasonal colors, best shades, and styling recommendations.
            </p>
            <Button asChild size="lg">
              <Link href="/analyze">Start Consultation</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}