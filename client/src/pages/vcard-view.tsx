import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { User, Mail, Building2, Briefcase, Phone, Download, QrCode, ArrowLeft, Pencil } from "lucide-react";
import { Link } from "wouter";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { VCard } from "@shared/schema";

export default function VCardView() {
  const params = useParams<{ shortCode: string }>();
  const shortCode = params.shortCode;

  const { data: vcard, isLoading, error } = useQuery<VCard>({
    queryKey: ["/api/vcards", shortCode],
    enabled: !!shortCode,
  });

  const downloadVCard = () => {
    if (!vcard) return;
    window.open(`/api/vcards/${vcard.shortCode}/download`, "_blank");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Skeleton className="h-16 w-16 rounded-full mx-auto mb-4" />
            <Skeleton className="h-8 w-48 mx-auto mb-2" />
            <Skeleton className="h-4 w-32 mx-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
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

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-md bg-primary">
                <QrCode className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">VCard QR</span>
            </div>
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8 md:py-12">
        <Card>
          <CardHeader className="text-center pb-2">
            <div className="mx-auto p-4 rounded-full bg-primary/10 mb-4">
              <User className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl" data-testid="text-contact-name">
              {vcard.firstName} {vcard.lastName}
            </CardTitle>
            {(vcard.jobTitle || vcard.company) && (
              <CardDescription className="text-base" data-testid="text-contact-role">
                {vcard.jobTitle}{vcard.jobTitle && vcard.company && " at "}{vcard.company}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                <div className="p-2 rounded-full bg-background">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <a 
                    href={`mailto:${vcard.email}`} 
                    className="font-medium hover:text-primary transition-colors"
                    data-testid="link-email"
                  >
                    {vcard.email}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                <div className="p-2 rounded-full bg-background">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <a 
                    href={`tel:${vcard.phone}`} 
                    className="font-medium hover:text-primary transition-colors"
                    data-testid="link-phone"
                  >
                    {vcard.phone}
                  </a>
                </div>
              </div>

              {vcard.company && (
                <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                  <div className="p-2 rounded-full bg-background">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Company</p>
                    <p className="font-medium" data-testid="text-company">{vcard.company}</p>
                  </div>
                </div>
              )}

              {vcard.jobTitle && (
                <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                  <div className="p-2 rounded-full bg-background">
                    <Briefcase className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Job Title</p>
                    <p className="font-medium" data-testid="text-job-title">{vcard.jobTitle}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button 
                size="lg"
                onClick={downloadVCard}
                data-testid="button-save-contact"
              >
                <Download className="mr-2 h-5 w-5" />
                Save Contact
              </Button>
              <Link href={`/v/${shortCode}/edit`}>
                <Button 
                  variant="outline"
                  size="lg"
                  className="w-full"
                  data-testid="button-edit-vcard"
                >
                  <Pencil className="mr-2 h-5 w-5" />
                  Edit VCard
                </Button>
              </Link>
            </div>

            <div className="text-center pt-4 border-t">
              <Link href="/">
                <Button variant="ghost" size="sm" data-testid="button-create-own">
                  Create your own VCard QR code
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
