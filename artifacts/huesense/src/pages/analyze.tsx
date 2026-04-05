import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateAnalysis, CreateAnalysisBody } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Camera, Image as ImageIcon, Upload, Loader2, Sparkles } from "lucide-react";

const analysisSchema = z.object({
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  notes: z.string().optional(),
}).refine((data) => {
  // We need either a base64 image (handled in state) or a URL
  // Validation for base64 is done manually before submission
  return true;
}, {
  message: "Please provide an image",
});

type AnalysisFormValues = z.infer<typeof analysisSchema>;

export default function Analyze() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [imageBase64, setImageBase64] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("upload");
  
  const createAnalysisMutation = useCreateAnalysis();

  const form = useForm<AnalysisFormValues>({
    resolver: zodResolver(analysisSchema),
    defaultValues: {
      imageUrl: "",
      notes: "",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "File too large",
        description: "Image must be under 5MB",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImageBase64(base64String);
      setPreviewUrl(base64String);
      form.setValue("imageUrl", ""); // Clear URL if file uploaded
    };
    reader.readAsDataURL(file);
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    form.setValue("imageUrl", url);
    if (url && z.string().url().safeParse(url).success) {
      setPreviewUrl(url);
      setImageBase64(""); // Clear file if URL provided
    } else if (!url) {
      setPreviewUrl("");
    }
  };

  const clearImage = () => {
    setImageBase64("");
    setPreviewUrl("");
    form.setValue("imageUrl", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onSubmit = (data: AnalysisFormValues) => {
    if (!imageBase64 && !data.imageUrl) {
      toast({
        variant: "destructive",
        title: "Missing Image",
        description: "Please upload a photo or provide an image URL.",
      });
      return;
    }

    const payload: CreateAnalysisBody = {
      notes: data.notes,
    };

    if (imageBase64) {
      payload.imageBase64 = imageBase64;
    } else if (data.imageUrl) {
      payload.imageUrl = data.imageUrl;
    }

    createAnalysisMutation.mutate({ data: payload }, {
      onSuccess: (response) => {
        toast({
          title: "Analysis Complete",
          description: "Your color profile has been generated.",
        });
        setLocation(`/analyses/${response.id}`);
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: error.message || "We couldn't analyze the image. Please try another.",
        });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">Color Analysis</h1>
        <p className="text-muted-foreground mt-1">Upload a photo to discover your seasonal palette.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Provide Photo</CardTitle>
              <CardDescription>
                For best results, use a well-lit, forward-facing photo without heavy makeup or filters.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="upload">Upload File</TabsTrigger>
                  <TabsTrigger value="url">Image URL</TabsTrigger>
                </TabsList>
                
                <TabsContent value="upload" className="space-y-4">
                  <div 
                    className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
                    <p className="font-medium">Click to upload photo</p>
                    <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 5MB</p>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/jpeg,image/png,image/webp" 
                      onChange={handleFileChange} 
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="url" className="space-y-4">
                  <Form {...form}>
                    <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Image URL</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="https://example.com/photo.jpg" 
                              {...field} 
                              onChange={(e) => {
                                field.onChange(e);
                                handleUrlChange(e);
                              }}
                            />
                          </FormControl>
                          <FormDescription>Link to a publicly accessible image</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </Form>
                </TabsContent>
              </Tabs>

              <div className="mt-8">
                <Form {...form}>
                  <form id="analysis-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Additional Notes (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Any specific features you want the AI to consider? (e.g., 'I dye my hair lighter than natural')" 
                              className="resize-none" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </form>
                </Form>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/20 border-t">
              <Button 
                form="analysis-form" 
                type="submit" 
                className="w-full" 
                disabled={(!imageBase64 && !form.getValues("imageUrl")) || createAnalysisMutation.isPending}
                size="lg"
              >
                {createAnalysisMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing your features...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Analyze Colors
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div>
          <Card className="h-full bg-muted/10 border-dashed">
            <CardContent className="p-6 h-full flex flex-col">
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-muted-foreground" />
                Image Preview
              </h3>
              
              <div className="flex-1 flex items-center justify-center bg-muted/30 rounded-lg overflow-hidden border border-border relative min-h-[300px]">
                {previewUrl ? (
                  <>
                    <img 
                      src={previewUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "";
                        toast({ variant: "destructive", title: "Error loading image", description: "The image URL might be invalid or restricted." });
                      }}
                    />
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      className="absolute top-2 right-2 opacity-80 hover:opacity-100"
                      onClick={clearImage}
                      disabled={createAnalysisMutation.isPending}
                    >
                      Remove
                    </Button>
                  </>
                ) : (
                  <div className="text-center text-muted-foreground p-6">
                    <Camera className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>No image selected</p>
                  </div>
                )}
                
                {createAnalysisMutation.isPending && (
                  <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
                    <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                    <h4 className="font-serif text-xl font-bold mb-2">Analyzing Features</h4>
                    <p className="text-sm text-muted-foreground max-w-xs">
                      Our AI is examining skin undertones, hair reflections, and eye contrast...
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}