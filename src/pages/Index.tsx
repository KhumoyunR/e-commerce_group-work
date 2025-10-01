import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { ListingCard, type Listing } from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SAMPLE_LISTINGS: Listing[] = [
  {
    id: "1",
    title: "Vintage Leather Jacket",
    description: "Authentic vintage leather jacket from the 80s, excellent condition with minimal wear. Perfect for collectors and fashion enthusiasts.",
    price: 150,
    images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 175,
    bidsCount: 8,
    category: "Fashion",
  },
  {
    id: "2",
    title: "MacBook Pro 14\" M2",
    description: "Like-new MacBook Pro with M2 chip, 16GB RAM, 512GB SSD. Used for 3 months, comes with original box and accessories.",
    price: 1899,
    images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80"],
    biddingEnabled: false,
    category: "Electronics",
  },
  {
    id: "3",
    title: "Mid-Century Modern Chair",
    description: "Beautiful teak wood chair with original upholstery. Designer piece from the 1960s, recently restored.",
    price: 300,
    images: ["https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 325,
    bidsCount: 5,
    category: "Furniture",
  },
  {
    id: "4",
    title: "Professional Camera Kit",
    description: "Canon EOS R6 with 24-70mm lens, extra batteries, SD cards, and carrying case. Perfect for professionals.",
    price: 2200,
    images: ["https://images.unsplash.com/photo-1606988299160-e65a8c18ed47?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 2100,
    bidsCount: 12,
    category: "Electronics",
  },
  {
    id: "5",
    title: "Handmade Ceramic Vase",
    description: "Unique handcrafted vase by local artist. Features beautiful glaze patterns and perfect craftsmanship.",
    price: 85,
    images: ["https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80"],
    biddingEnabled: false,
    category: "Art",
  },
  {
    id: "6",
    title: "Mountain Bike - Carbon Frame",
    description: "High-end carbon fiber mountain bike, full suspension, barely used. Includes pedals and accessories.",
    price: 1500,
    images: ["https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 1450,
    bidsCount: 3,
    category: "Sports",
  },
];

export default function Index() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const stored = localStorage.getItem("listings");
    if (stored) {
      const storedListings = JSON.parse(stored);
      setListings([...SAMPLE_LISTINGS, ...storedListings]);
    } else {
      setListings(SAMPLE_LISTINGS);
      localStorage.setItem("listings", JSON.stringify([]));
    }
  }, []);

  const filteredListings = filter === "all" 
    ? listings 
    : filter === "auction"
    ? listings.filter(l => l.biddingEnabled)
    : listings.filter(l => !l.biddingEnabled);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-20 px-4 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container mx-auto text-center max-w-4xl">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            Buy & Sell Anything
            <span className="block text-primary mt-2">Your Local Marketplace</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Discover unique items or list your own. Join thousands of buyers and sellers in our trusted community.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button size="lg" className="text-lg px-8">
              Start Shopping
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8">
              Sell an Item
            </Button>
          </div>
        </div>
      </section>

      {/* Listings Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <Tabs value={filter} onValueChange={setFilter} className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="all">All Items</TabsTrigger>
              <TabsTrigger value="auction">Auctions</TabsTrigger>
              <TabsTrigger value="fixed">Buy Now</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {filteredListings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No listings found. Be the first to list an item!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
