import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, User, ShoppingCart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { toast } from "sonner";

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [listing, setListing] = useState<any | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reviewRefresh, setReviewRefresh] = useState(0);

  useEffect(() => {
    if (id) {
      fetchListing();
    }
  }, [id]);

  const fetchListing = async () => {
    setLoading(true);
    
    const { data, error } = await supabase
      .from("listings")
      .select(`
        *,
        categories (
          id,
          name,
          slug
        ),
        profiles!listings_seller_id_fkey (
          id,
          full_name,
          avatar_url,
          email
        )
      `)
      .eq("id", id)
      .single();
    
    if (error) {
      console.error("Error fetching listing:", error);
      toast.error("Failed to load listing");
      setLoading(false);
      return;
    }
    
    setListing(data);
    setLoading(false);
  };

  const handleContactSeller = async () => {
    if (!user) {
      toast.error("Please login to contact the seller");
      navigate("/auth");
      return;
    }

    if (user.id === listing?.seller_id) {
      toast.error("You cannot message yourself");
      return;
    }

    // Create initial message
    const { error } = await supabase
      .from("messages")
      .insert({
        sender_id: user.id,
        recipient_id: listing.seller_id,
        listing_id: id,
        subject: `Inquiry about: ${listing.title}`,
        message: `Hi, I'm interested in your listing "${listing.title}". Is it still available?`,
      });

    if (error) {
      console.error("Error creating message:", error);
      toast.error("Failed to send message");
      return;
    }

    toast.success("Message sent! Check your messages.");
    navigate("/messages");
  };

  const handleAddToCart = () => {
    if (!user) {
      toast.error("Please login to add items to cart");
      navigate("/auth");
      return;
    }

    if (!listing) return;

    addToCart({
      listingId: listing.id,
      title: listing.title,
      price: listing.price,
      quantity: 1,
      image: listing.images[0],
      sellerId: listing.seller_id,
      stockQuantity: listing.stock_quantity,
    });

    toast.success("Added to cart!");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-muted-foreground">Listing not found</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }


  const nextImage = () => {
    if (listing && listing.images) {
      setCurrentImageIndex((prev) => (prev + 1) % listing.images.length);
    }
  };

  const prevImage = () => {
    if (listing && listing.images) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? listing.images.length - 1 : prev - 1
      );
    }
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
          Back to listings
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
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="text-4xl font-bold text-foreground">{listing.title}</h1>
                <Badge variant="secondary">{listing.categories?.name || "Uncategorized"}</Badge>
              </div>
              
              <p className="text-muted-foreground text-lg">{listing.description}</p>
            </div>

            <Card className="p-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Price</p>
                  <p className="text-4xl font-bold text-foreground">
                    ${listing.price}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    {listing.stock_quantity > 0 
                      ? `${listing.stock_quantity} in stock` 
                      : "Out of stock"}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    className="flex-1" 
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={listing.stock_quantity === 0}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {listing.stock_quantity === 0 ? "Out of Stock" : "Add to Cart"}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={handleContactSeller}
                  >
                    <User className="h-4 w-4 mr-2" />
                    Contact
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-muted/50">
              <h3 className="font-semibold mb-3">Seller Information</h3>
              <div className="flex items-center gap-3 mb-3">
                {listing.profiles?.avatar_url ? (
                  <img 
                    src={listing.profiles.avatar_url} 
                    alt={listing.profiles.full_name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                )}
                <div>
                  <p className="font-medium">{listing.profiles?.full_name || "Anonymous"}</p>
                  <p className="text-xs text-muted-foreground">Verified Seller</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                All transactions are secure. Contact the seller for more details.
              </p>
            </Card>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-12 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Customer Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <ReviewList listingId={id!} refreshTrigger={reviewRefresh} />
            </CardContent>
          </Card>

          {user && (
            <Card>
              <CardHeader>
                <CardTitle>Write a Review</CardTitle>
                <CardDescription>Share your experience with this product</CardDescription>
              </CardHeader>
              <CardContent>
                <ReviewForm 
                  listingId={id!} 
                  sellerId={listing.seller_id}
                  onReviewSubmitted={() => setReviewRefresh(prev => prev + 1)}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
