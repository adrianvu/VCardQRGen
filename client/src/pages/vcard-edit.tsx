import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { User, Mail, Building2, Briefcase, Phone, Save, QrCode, ArrowLeft, Loader2, Lock } from "lucide-react";
import { Link } from "wouter";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertVCardSchema, type InsertVCard, type VCard } from "@shared/schema";

export default function VCardEdit() {
  const { toast } = useToast();
  const params = useParams<{ shortCode: string }>();
  const [, setLocation] = useLocation();
  const shortCode = params.shortCode;
  const [passwordVerified, setPasswordVerified] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState("");

  const { data: vcard, isLoading, error } = useQuery<VCard>({
    queryKey: ["/api/vcards", shortCode],
    enabled: !!shortCode,
  });

  const form = useForm<Omit<InsertVCard, 'password'>>({
    resolver: zodResolver(insertVCardSchema.omit({ password: true })),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      company: "",
      jobTitle: "",
      phone: "",
    },
  });

  useEffect(() => {
    if (vcard) {
      form.reset({
        firstName: vcard.firstName,
        lastName: vcard.lastName,
        email: vcard.email,
        phone: vcard.phone,
        company: vcard.company || "",
        jobTitle: vcard.jobTitle || "",
      } as Omit<InsertVCard, 'password'>);
    }
  }, [vcard, form]);

  const updateVCardMutation = useMutation({
    mutationFn: async (data: Omit<InsertVCard, 'password'>) => {
      const response = await apiRequest("PUT", `/api/vcards/${shortCode}`, {
        ...data,
        password: verifyPassword,
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update VCard");
      }
      return await response.json() as VCard;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/vcards", shortCode] });
      toast({
        title: "VCard Updated",
        description: "Your contact information has been saved!",
      });
      setLocation(`/v/${data.shortCode}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update VCard",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: Omit<InsertVCard, 'password'>) => {
    updateVCardMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-md bg-primary">
                <QrCode className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">VCard QR</span>
            </div>
          </div>
        </header>
        <main className="max-w-2xl mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-48 mb-2" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (error || !vcard) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto p-4 rounded-full bg-destructive/10 mb-4">
              <QrCode className="h-12 w-12 text-destructive" />
            </div>
            <CardTitle>VCard Not Found</CardTitle>
            <CardDescription>
              This contact card link may have expired or doesn't exist.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button variant="outline" data-testid="button-go-home">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Create Your Own VCard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!passwordVerified) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <Link href="/">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-md bg-primary">
                  <QrCode className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">VCard QR</span>
              </div>
            </Link>
            <Link href={`/v/${shortCode}`}>
              <Button variant="ghost" size="sm" data-testid="button-back-to-view">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
          </div>
        </header>
        <main className="max-w-md mx-auto px-4 py-12 flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Verify Password
              </CardTitle>
              <CardDescription>
                Enter your password to edit this VCard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => {
                e.preventDefault();
                if (verifyPassword) {
                  setPasswordVerified(true);
                } else {
                  toast({
                    title: "Error",
                    description: "Please enter your password",
                    variant: "destructive",
                  });
                }
              }} className="space-y-4">
                <div>
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={verifyPassword}
                    onChange={(e) => setVerifyPassword(e.target.value)}
                    data-testid="input-verify-password"
                    className="mt-2"
                  />
                </div>
                <div className="flex gap-2">
                  <Link href={`/v/${shortCode}`} className="flex-1">
                    <Button type="button" variant="outline" className="w-full" data-testid="button-cancel-edit">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit" className="flex-1" data-testid="button-verify-password">
                    Continue
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-md bg-primary">
                <QrCode className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">VCard QR</span>
            </div>
          </Link>
          <Link href={`/v/${shortCode}`}>
            <Button variant="ghost" size="sm" data-testid="button-back-to-view">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to VCard
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 md:py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Edit Contact Information</CardTitle>
            <CardDescription>
              Update your VCard details. The shortlink will remain the same.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          First Name <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="John" 
                            data-testid="input-edit-first-name"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          Last Name <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Doe" 
                            data-testid="input-edit-last-name"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        Email Address <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="john.doe@example.com" 
                          data-testid="input-edit-email"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        Phone Number <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="tel" 
                          placeholder="+1 (555) 123-4567" 
                          data-testid="input-edit-phone"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        Company
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Acme Inc." 
                          data-testid="input-edit-company"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="jobTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        Job Title
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Software Engineer" 
                          data-testid="input-edit-job-title"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-3 pt-2">
                  <Link href={`/v/${shortCode}`} className="flex-1">
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="w-full"
                      data-testid="button-cancel-edit"
                    >
                      Cancel
                    </Button>
                  </Link>
                  <Button 
                    type="submit" 
                    className="flex-1"
                    disabled={updateVCardMutation.isPending}
                    data-testid="button-save-changes"
                  >
                    {updateVCardMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
