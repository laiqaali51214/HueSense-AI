import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { format } from "date-fns";
import { 
  useGetPalette, 
  getGetPaletteQueryKey,
  useDeletePalette
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Trash2, Check, Copy, Sparkles } from "lucide-react";

export default function PaletteDetail() {
  const [, params] = useRoute("/palettes/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const { data: palette, isLoading, isError } = useGetPalette(id, {
    query: { enabled: !!id, queryKey: getGetPaletteQueryKey(id) }
  });

  const deletePaletteMutation = useDeletePalette();

  const handleCopyHex = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
    toast({
      title: "Color copied",
      description: `${hex} copied to clipboard`,
      duration: 2000,
    });
  };

  const handleDelete = () => {
    deletePaletteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({
          title: "Palette deleted",
          description: "The palette has been removed from your collection.",
        });
        setLocation("/palettes");
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: err.message || "Failed to delete palette",
        });
      }
    });
  };

  if (isError) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Palette not found</h2>
        <Button asChild><Link href="/palettes">Back to Library</Link></Button>
      </div>
    );
  }

  if (isLoading || !palette) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="aspect-square rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="shrink-0">
            <Link href="/palettes"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-serif font-bold tracking-tight">{palette.name}</h1>
              {palette.isFeatured && (
                <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider flex items-center">
                  <Sparkles className="w-3 h-3 mr-1" /> Featured
                </span>
              )}
            </div>
            <p className="text-muted-foreground mt-1">
              Created on {format(new Date(palette.createdAt), "MMMM d, yyyy")}
            </p>
          </div>
        </div>
        
        {!palette.isFeatured && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="gap-2">
                <Trash2 className="w-4 h-4" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the palette "{palette.name}". This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  {deletePaletteMutation.isPending ? "Deleting..." : "Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {palette.description && (
        <p className="text-lg max-w-3xl leading-relaxed">{palette.description}</p>
      )}

      {palette.tags && palette.tags.length > 0 && (
        <div className="flex gap-2">
          {palette.tags.map((tag, i) => (
            <span key={i} className="px-3 py-1 bg-secondary/30 text-secondary-foreground rounded-full text-sm font-medium">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Master Color Bar */}
      <div className="h-24 w-full flex rounded-xl overflow-hidden shadow-sm border border-border">
        {palette.colors.map((color, i) => (
          <div 
            key={i} 
            className="flex-1 h-full transition-all hover:flex-[2] cursor-pointer" 
            style={{ backgroundColor: color.hex }}
            onClick={() => handleCopyHex(color.hex)}
            title={color.name}
          />
        ))}
      </div>

      {/* Individual Swatches */}
      <div>
        <h2 className="text-xl font-serif font-bold mb-6 border-b pb-2">Color Swatches</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {palette.colors.map((color, i) => (
            <div key={i} className="group relative">
              <Card 
                className="overflow-hidden border-none shadow-md transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
                onClick={() => handleCopyHex(color.hex)}
              >
                <div 
                  className="aspect-square w-full"
                  style={{ backgroundColor: color.hex }}
                />
                <CardContent className="p-4 bg-card">
                  <p className="font-medium text-sm truncate">{color.name}</p>
                  <div className="flex items-center justify-between mt-1 text-muted-foreground">
                    <p className="text-xs font-mono uppercase">{color.hex}</p>
                    {copiedHex === color.hex ? (
                      <Check className="w-3 h-3 text-green-500" />
                    ) : (
                      <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {palette.analysisId && (
        <div className="pt-8 border-t">
          <Button asChild variant="outline">
            <Link href={`/analyses/${palette.analysisId}`}>View Original Analysis</Link>
          </Button>
        </div>
      )}
    </div>
  );
}