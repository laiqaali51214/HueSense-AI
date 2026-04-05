import { Link } from "wouter";
import { format } from "date-fns";
import { 
  useGetAnalysisStats, 
  useListPalettes, 
  useGetRecommendationSummary,
  getGetAnalysisStatsQueryKey,
  getListPalettesQueryKey,
  getGetRecommendationSummaryQueryKey 
} from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Palette, Sparkles, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: isLoadingStats } = useGetAnalysisStats({
    query: { queryKey: getGetAnalysisStatsQueryKey() }
  });

  const { data: palettesData, isLoading: isLoadingPalettes } = useListPalettes({
    query: { queryKey: getListPalettesQueryKey() }
  });

  const { data: recSummary, isLoading: isLoadingSummary } = useGetRecommendationSummary({
    query: { queryKey: getGetRecommendationSummaryQueryKey() }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground mt-1">Your personal color intelligence hub</p>
        </div>
        <Button asChild className="shrink-0 gap-2">
          <Link href="/analyze">
            <Camera className="w-4 h-4" />
            New Analysis
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Season Summary Card */}
        <Card className="md:col-span-2 overflow-hidden border-primary/20 shadow-sm relative">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Sparkles className="w-32 h-32" />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" /> 
              Your Style Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingSummary ? (
              <div className="space-y-4 mt-4">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-4 w-full max-w-md" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : recSummary?.seasonType ? (
              <div className="space-y-6 mt-2">
                <div>
                  <h2 className="text-4xl font-serif font-bold text-foreground">
                    {recSummary.seasonType}
                  </h2>
                  <p className="text-lg text-muted-foreground mt-1 capitalize">
                    {recSummary.undertone} Undertone
                  </p>
                </div>
                
                {recSummary.topTip && (
                  <div className="bg-primary/5 border border-primary/10 rounded-lg p-4">
                    <p className="text-sm font-medium leading-relaxed">
                      "{recSummary.topTip}"
                    </p>
                  </div>
                )}
                
                <div>
                  <p className="text-sm font-medium mb-3">Your Power Colors</p>
                  <div className="flex flex-wrap gap-3">
                    {recSummary.keyColors.slice(0, 6).map((color, i) => (
                      <div 
                        key={i} 
                        className="w-10 h-10 rounded-full shadow-sm border border-border/50 transition-transform hover:scale-110"
                        style={{ backgroundColor: color }}
                        title="Power Color"
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center space-y-4">
                <p className="text-muted-foreground">You haven't completed a color analysis yet.</p>
                <Button asChild variant="outline">
                  <Link href="/analyze">Discover Your Colors</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Card */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingStats ? (
              <div className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col">
                  <span className="text-3xl font-serif font-bold">{stats?.totalAnalyses || 0}</span>
                  <span className="text-sm text-muted-foreground">Total Analyses</span>
                </div>
                
                <div className="flex flex-col">
                  <span className="text-3xl font-serif font-bold">{palettesData?.total || 0}</span>
                  <span className="text-sm text-muted-foreground">Saved Palettes</span>
                </div>
                
                {stats?.recentAnalysis && (
                  <div className="pt-4 border-t">
                    <p className="text-sm font-medium mb-1">Latest Analysis</p>
                    <p className="text-xs text-muted-foreground mb-3">
                      {format(new Date(stats.recentAnalysis.createdAt), "MMM d, yyyy")}
                    </p>
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link href={`/analyses/${stats.recentAnalysis.id}`}>View Details</Link>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Palettes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-serif font-bold tracking-tight flex items-center gap-2">
            <Palette className="w-6 h-6" />
            Recent Palettes
          </h2>
          <Button asChild variant="link" className="hidden sm:flex">
            <Link href="/palettes">View all <ArrowRight className="w-4 h-4 ml-1" /></Link>
          </Button>
        </div>
        
        {isLoadingPalettes ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-48 w-full rounded-xl" />
            ))}
          </div>
        ) : palettesData && palettesData.palettes.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {palettesData.palettes.slice(0, 3).map(palette => (
              <Card key={palette.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="h-24 flex">
                  {palette.colors.slice(0, 5).map((color, i) => (
                    <div 
                      key={i} 
                      className="flex-1 h-full" 
                      style={{ backgroundColor: color.hex }}
                    />
                  ))}
                </div>
                <CardHeader className="p-4">
                  <CardTitle className="text-base truncate">{palette.name}</CardTitle>
                  <CardDescription className="text-xs truncate">
                    {palette.colors.length} colors
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <Button asChild variant="secondary" size="sm" className="w-full">
                    <Link href={`/palettes/${palette.id}`}>View Palette</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed bg-muted/30">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Palette className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-lg font-medium">No saved palettes yet</p>
              <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-4">
                Save colors from your analysis results to create personal palettes.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}