import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search, Pencil, QrCode, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { VCard } from "@shared/schema";

export default function Admin() {
  const [, setLocation] = useLocation();
  const [searchShortCode, setSearchShortCode] = useState("");
  const [foundVCard, setFoundVCard] = useState<VCard | null>(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchShortCode.trim()) {
      setError("Please enter a shortcode");
      return;
    }

    try {
      const response = await fetch(`/api/vcards/${searchShortCode}`);
      if (!response.ok) {
        setError("VCard not found");
        setFoundVCard(null);
      } else {
        const vcard = await response.json();
        setFoundVCard(vcard);
        setError(null);
      }
    } catch {
      setError("Failed to search for VCard");
      setFoundVCard(null);
    }
    setSearched(true);
  };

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
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 md:py-12">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Manage Your VCards</CardTitle>
            <CardDescription>
              Search for a VCard by its shortcode to edit or delete it
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <Label htmlFor="shortcode" className="text-sm font-medium">
                  Shortcode
                </Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="shortcode"
                    placeholder="e.g., abc123XY"
                    value={searchShortCode}
                    onChange={(e) => setSearchShortCode(e.target.value)}
                    data-testid="input-search-shortcode"
                  />
                  <Button
                    type="submit"
                    data-testid="button-search-vcard"
                  >
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </Button>
                </div>
              </div>

              {error && searched && (
                <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                  {error}
                </div>
              )}

              {foundVCard && (
                <div className="pt-4 border-t space-y-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <h3 className="font-semibold mb-2" data-testid="text-admin-name">
                      {foundVCard.firstName} {foundVCard.lastName}
                    </h3>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p data-testid="text-admin-email">{foundVCard.email}</p>
                      <p data-testid="text-admin-phone">{foundVCard.phone}</p>
                      {foundVCard.company && (
                        <p data-testid="text-admin-company">{foundVCard.company}</p>
                      )}
                      {foundVCard.jobTitle && (
                        <p data-testid="text-admin-title">{foundVCard.jobTitle}</p>
                      )}
                      <p className="text-xs pt-2 font-mono text-muted-foreground">
                        Shortcode: {foundVCard.shortCode}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/v/${foundVCard.shortCode}/edit`} className="flex-1">
                      <Button className="w-full" data-testid="button-edit-from-admin">
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit VCard
                      </Button>
                    </Link>
                    <Link href={`/v/${foundVCard.shortCode}`} className="flex-1">
                      <Button variant="outline" className="w-full" data-testid="button-view-from-admin">
                        View Page
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              {!error && !foundVCard && searched && (
                <div className="p-4 rounded-lg bg-muted/50 text-center text-sm text-muted-foreground">
                  No results found
                </div>
              )}
            </form>

            <div className="mt-8 pt-6 border-t">
              <p className="text-sm text-muted-foreground mb-3">
                Don't have a shortcode? You can:
              </p>
              <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
                <li>Check the QR code you generated when creating the VCard</li>
                <li>The shortcode is shown on the results page after creation</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
