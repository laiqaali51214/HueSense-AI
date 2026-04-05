import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  useGetUserProfile, 
  getGetUserProfileQueryKey,
  useUpdateUserProfile,
  UpdateProfileBody
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserCircle, ShieldAlert } from "lucide-react";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  skinTone: z.string().optional(),
  hairColor: z.string().optional(),
  eyeColor: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useGetUserProfile({
    query: { queryKey: getGetUserProfileQueryKey() }
  });

  const updateProfileMutation = useUpdateUserProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      skinTone: "",
      hairColor: "",
      eyeColor: "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name || "",
        skinTone: profile.skinTone || "",
        hairColor: profile.hairColor || "",
        eyeColor: profile.eyeColor || "",
      });
    }
  }, [profile, form]);

  const onSubmit = (data: ProfileFormValues) => {
    const payload: UpdateProfileBody = {
      name: data.name,
      skinTone: data.skinTone,
      hairColor: data.hairColor,
      eyeColor: data.eyeColor,
    };

    updateProfileMutation.mutate({ data: payload }, {
      onSuccess: () => {
        toast({
          title: "Profile updated",
          description: "Your personal information has been saved.",
        });
        queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey() });
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Update failed",
          description: err.message || "Failed to update profile.",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-8 max-w-3xl mx-auto">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-serif font-bold tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your profile and styling preferences</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardContent className="p-6 text-center space-y-4">
              <Avatar className="h-24 w-24 mx-auto border-4 border-background shadow-sm">
                <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                  {profile?.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-serif font-bold text-xl">{profile?.name}</h3>
                <p className="text-sm text-muted-foreground break-all">{profile?.email}</p>
                {profile?.role === 'admin' && (
                  <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
                    <ShieldAlert className="w-3 h-3 mr-1" /> Admin
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Consultation Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground text-sm">Analyses</span>
                <span className="font-medium">{profile?.totalAnalyses || 0}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground text-sm">Saved Palettes</span>
                <span className="font-medium">{profile?.totalPalettes || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground text-sm">Current Season</span>
                <span className="font-serif font-medium text-primary">
                  {profile?.seasonType || "Unknown"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCircle className="w-5 h-5 text-primary" />
                Personal Details
              </CardTitle>
              <CardDescription>
                Update your natural features. This helps refine future AI color analyses.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form id="profile-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="space-y-4 pt-4 border-t border-border/50">
                    <h4 className="text-sm font-medium tracking-tight">Feature Profile</h4>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="skinTone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Skin Tone</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Fair, Olive, Deep" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="hairColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Natural Hair Color</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Ash Blonde, Dark Brown" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="eyeColor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Eye Color</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Hazel, Blue-Grey" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </form>
              </Form>
            </CardContent>
            <CardFooter className="bg-muted/20 border-t pt-6">
              <Button 
                form="profile-form" 
                type="submit" 
                disabled={updateProfileMutation.isPending}
                className="ml-auto"
              >
                {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}