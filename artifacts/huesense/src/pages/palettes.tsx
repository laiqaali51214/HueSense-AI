import { Link } from "wouter";
import { format } from "date-fns";
import { 
  useListPalettes, 
  getListPalettesQueryKey,
  useGetFeaturedPalettes,
  getGetFeaturedPalettesQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, Star, Plus } from "lucide-react";

export default function Palettes() {
  const { data: userPalettes, isLoading: isLoadingUser } = useListPalettes({
    query: { queryKey: getListPalettesQueryKey() }
  });

  const { data: featuredPalettes, isLoading: isLoadingFeatured } = useGetFeaturedPalettes({
    query: { queryKey: getGetFeaturedPalettesQueryKey() }
  });

  const PaletteGrid = ({ palettes, isLoading, emptyMessage }: any) => {
    if (isLoading) {
      return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      );
    }

    if (!palettes || palettes.length === 0) {
      return (
        <Card className="border-dashed bg-muted/30">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Palette className="w-12 h-12 text-muted-foreground opacity-30 mb-4" />
            <h3 className="text-xl font-serif font-bold mb-2">No palettes found</h3>
            <p className="text-muted-foreground">{emptyMessage}</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {palettes.map((palette: any) => (
          <Card key={palette.id} className="overflow-hidden hover:shadow-md transition-all group flex flex-col">
            <div className="h-32 flex flex-col">
              <div className="flex flex-1 w-full">
                {palette.colors.slice(0, 6).map((color: any, i: number) => (
                  <div 
                    key={i} 
                    className="flex-1 h-full transition-transform hover:scale-x-110 origin-left duration-300" 
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
            <CardHeader className="p-5 pb-3">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <CardTitle className="text-lg font-serif line-clamp-1">{palette.name}</CardTitle>
                  <CardDescription className="text-xs mt-1">
                    {format(new Date(palette.createdAt), "MMM d, yyyy")}
                  </CardDescription>
                </div>
                {palette.isFeatured && (
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 shrink-0" />
                )}
              </div>
            </CardHeader>
            <CardContent className="px-5 py-0 flex-1">
              {palette.tags && palette.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {palette.tags.slice(0, 3).map((tag: string, i: number) => (
                    <span key={i} className="text-[10px] bg-secondary/30 text-secondary-foreground px-2 py-0.5 rounded-full font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter className="p-5 pt-3">
              <Button asChild variant="outline" className="w-full group-hover:border-primary group-hover:text-primary transition-colors">
                <Link href={`/palettes/${palette.id}`}>Open Palette</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight">Color Library</h1>
          <p className="text-muted-foreground mt-1">Your saved color combinations and curated inspiration</p>
        </div>
      </div>

      <Tabs defaultValue="my-palettes" className="space-y-6">
        <TabsList>
          <TabsTrigger value="my-palettes" className="gap-2">
            <Palette className="w-4 h-4" /> My Palettes
          </TabsTrigger>
          <TabsTrigger value="featured" className="gap-2">
            <Star className="w-4 h-4" /> Inspiration
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="my-palettes" className="space-y-6">
          <PaletteGrid 
            palettes={userPalettes?.palettes} 
            isLoading={isLoadingUser} 
            emptyMessage="Save a palette from your analysis results to see it here."
          />
        </TabsContent>
        
        <TabsContent value="featured">
          <div className="mb-6">
            <h2 className="text-lg font-serif font-bold">Curated by Stylists</h2>
            <p className="text-sm text-muted-foreground">Trending and seasonal color combinations for your inspiration.</p>
          </div>
          <PaletteGrid 
            palettes={featuredPalettes?.palettes} 
            isLoading={isLoadingFeatured} 
            emptyMessage="No featured palettes available right now."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}