import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  stock_quantity: number;
  categories?: {
    id: string;
    name: string;
    slug: string;
  };
}

interface ListingCardProps {
  listing: Listing;
}

export const ListingCard = ({ listing }: ListingCardProps) => {
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    fetchRating();
  }, [listing.id]);

  const fetchRating = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("rating")
      .eq("listing_id", listing.id)
      .eq("is_approved", true);

    if (data && data.length > 0) {
      const avg = data.reduce((sum, r) => sum + r.rating, 0) / data.length;
      setAverageRating(avg);
      setReviewCount(data.length);
    }
  };

  return (
    <Link to={`/listing/${listing.id}`}>
      <Card className="group overflow-hidden border-border hover:shadow-lg transition-all duration-300">
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg line-clamp-1 text-foreground">
              {listing.title}
            </h3>
            <Badge variant="secondary" className="shrink-0 text-xs">
              {listing.categories?.name || "Other"}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2">
            {listing.description}
          </p>
          
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground">Price</p>
              <p className="text-xl font-bold text-foreground">
                ${listing.price}
              </p>
            </div>
            
            <div className="text-right">
              {averageRating !== null && (
                <div className="flex items-center gap-1 justify-end mb-1">
                  <Star className="w-3 h-3 fill-primary text-primary" />
                  <span className="text-xs font-medium">{averageRating.toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground">({reviewCount})</span>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                {listing.stock_quantity > 0 
                  ? `${listing.stock_quantity} left` 
                  : "Sold out"}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};
