import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { User, Mail, Building2, Briefcase, Phone, Download, Copy, Check, QrCode, Loader2, Lock } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertVCardSchema, type InsertVCard, type VCard } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const [generatedVCard, setGeneratedVCard] = useState<VCard | null>(null);
  const [copied, setCopied] = useState(false);

  const form = useForm<InsertVCard>({
    resolver: zodResolver(insertVCardSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      company: "",
      jobTitle: "",
      phone: "",
      password: "",
    },
  });

  const createVCardMutation = useMutation({
    mutationFn: async (data: InsertVCard) => {
      const response = await apiRequest("POST", "/api/vcards", data);
      return await response.json() as VCard;
    },
    onSuccess: (data) => {
      setGeneratedVCard(data);
      toast({
        title: "QR Code Generated",
        description: "Your VCard QR code is ready to share!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate QR code",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertVCard) => {
    createVCardMutation.mutate(data);
  };

  const getShortlinkUrl = () => {
    if (!generatedVCard) return "";
    const baseUrl = window.location.origin;
    return `${baseUrl}/v/${generatedVCard.shortCode}`;
  };

  const copyToClipboard = async () => {
    const url = getShortlinkUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Shortlink copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Failed to copy",
        description: "Please copy the link manually",
        variant: "destructive",
      });
    }
  };

  const downloadQRCode = () => {
    const svg = document.getElementById("qr-code-svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `vcard-qr-${generatedVCard?.shortCode}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const downloadVCard = () => {
    if (!generatedVCard) return;
    window.open(`/api/vcards/${generatedVCard.shortCode}/download`, "_blank");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-md bg-primary">
              <QrCode className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold">VCard QR</h1>
          </div>
          <a href="/admin">
            <Button variant="ghost" size="sm" data-testid="button-manage-vcards">
              Manage
            </Button>
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-3xl font-bold mb-3">Create Your Digital Business Card</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Enter your contact details below to generate a QR code. Anyone who scans it can instantly save your contact information.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8">
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Contact Information</CardTitle>
                <CardDescription>Fill in your details to generate your VCard</CardDescription>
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
                                data-testid="input-first-name"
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
                                data-testid="input-last-name"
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
                              data-testid="input-email"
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
                              data-testid="input-phone"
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
                              data-testid="input-company"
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
                              data-testid="input-job-title"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Lock className="h-4 w-4 text-muted-foreground" />
                            Password <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input 
                              type="password" 
                              placeholder="Create a password to edit later" 
                              data-testid="input-password"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={createVCardMutation.isPending}
                      data-testid="button-generate"
                    >
                      {createVCardMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <QrCode className="mr-2 h-4 w-4" />
                          Generate QR Code
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-xl">Your QR Code</CardTitle>
                <CardDescription>
                  {generatedVCard 
                    ? "Scan to save contact or share the link" 
                    : "Fill in the form to generate your QR code"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {generatedVCard ? (
                  <div className="space-y-6">
                    <div className="flex justify-center p-4 bg-white rounded-lg">
                      <QRCodeSVG
                        id="qr-code-svg"
                        value={getShortlinkUrl()}
                        size={200}
                        level="H"
                        includeMargin
                        data-testid="qr-code-display"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Shortlink URL</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          readOnly
                          value={getShortlinkUrl()}
                          className="font-mono text-sm"
                          data-testid="text-shortlink"
                        />
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={copyToClipboard}
                          data-testid="button-copy-link"
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="outline"
                        onClick={downloadQRCode}
                        className="w-full"
                        data-testid="button-download-qr"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        QR Code
                      </Button>
                      <Button
                        variant="outline"
                        onClick={downloadVCard}
                        className="w-full"
                        data-testid="button-download-vcard"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        VCard
                      </Button>
                    </div>

                    <div className="pt-4 border-t">
                      <h4 className="font-medium mb-2">Contact Preview</h4>
                      <div className="text-sm space-y-1 text-muted-foreground">
                        <p data-testid="text-preview-name">
                          <span className="font-medium text-foreground">{generatedVCard.firstName} {generatedVCard.lastName}</span>
                        </p>
                        {generatedVCard.jobTitle && (
                          <p data-testid="text-preview-title">{generatedVCard.jobTitle}</p>
                        )}
                        {generatedVCard.company && (
                          <p data-testid="text-preview-company">{generatedVCard.company}</p>
                        )}
                        <p data-testid="text-preview-email">{generatedVCard.email}</p>
                        <p data-testid="text-preview-phone">{generatedVCard.phone}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="p-4 rounded-full bg-muted mb-4">
                      <QrCode className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground mb-2">No QR code yet</p>
                    <p className="text-sm text-muted-foreground">
                      Enter your contact information and click "Generate QR Code"
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Create and share your digital business cards instantly with QR codes
          </p>
        </div>
      </footer>
    </div>
  );
}
