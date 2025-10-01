import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { toast } from "sonner";
import type { Listing } from "@/components/ListingCard";

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [bidAmount, setBidAmount] = useState("");

  useEffect(() => {
    const listings = JSON.parse(localStorage.getItem("listings") || "[]");
    const found = listings.find((l: Listing) => l.id === id);
    if (found) {
      setListing(found);
      setBidAmount(((found.currentBid || found.price) + 1).toString());
    }
  }, [id]);

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Sludinājums nav atrasts</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Atpakaļ uz sākumu
          </Button>
        </div>
      </div>
    );
  }

  const handleBid = () => {
    const amount = parseFloat(bidAmount);
    const minBid = (listing.currentBid || listing.price) + 1;
    
    if (amount < minBid) {
      toast.error(`Likme jābūt vismaz €${minBid}`);
      return;
    }

    const updatedListing = {
      ...listing,
      currentBid: amount,
      bidsCount: (listing.bidsCount || 0) + 1,
    };

    const listings = JSON.parse(localStorage.getItem("listings") || "[]");
    const updatedListings = listings.map((l: Listing) =>
      l.id === listing.id ? updatedListing : l
    );
    localStorage.setItem("listings", JSON.stringify(updatedListings));
    setListing(updatedListing);
    
    toast.success("Likme veiksmīgi iesniegta!");
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % listing.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? listing.images.length - 1 : prev - 1
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Atpakaļ uz sludinājumiem
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="relative aspect-square bg-muted">
                <img
                  src={listing.images[currentImageIndex]}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
                
                {listing.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-card/80 hover:bg-card"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-card/80 hover:bg-card"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>
            </Card>

            {listing.images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {listing.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      index === currentImageIndex
                        ? "border-primary"
                        : "border-transparent hover:border-border"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${listing.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Listing Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-4xl font-bold text-foreground leading-tight">{listing.title}</h1>
                <Badge variant="secondary">{listing.category}</Badge>
              </div>
              
              <p className="text-muted-foreground text-lg">{listing.description}</p>
            </div>

            <Card className="p-6">
              {listing.biddingEnabled ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Pašreizējā likme</p>
                    <p className="text-4xl font-bold text-primary">
                      €{listing.currentBid || listing.price}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {listing.bidsCount || 0} likmes iesniegtas
                    </p>
                  </div>

                  {listing.endTime && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm">Izsole beidzas drīz</span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-border space-y-3">
                    <Label htmlFor="bid">Tava likme (minimums €{(listing.currentBid || listing.price) + 1})</Label>
                    <div className="flex gap-2">
                      <Input
                        id="bid"
                        type="number"
                        step="0.01"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder="Ievadi likmes summu"
                      />
                      <Button onClick={handleBid} className="shrink-0 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                        Iesniegt Likmi
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Cena</p>
                    <p className="text-4xl font-bold text-foreground">
                      €{listing.price}
                    </p>
                  </div>
                  
                  <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90" size="lg">
                    Sazināties ar pārdevēju
                  </Button>
                </div>
              )}
            </Card>

            <Card className="p-6 bg-muted/30 border-border">
              <h3 className="font-semibold mb-2">Informācija par pārdevēju</h3>
              <p className="text-sm text-muted-foreground">
                Visi darījumi ir droši. Sazinies ar pārdevēju papildu informācijai.
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
