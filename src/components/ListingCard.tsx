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
      <Card className="group overflow-hidden border-border rounded-xl shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-hover)] hover:-translate-y-1 transition-all duration-300">
        <div className="aspect-square overflow-hidden bg-muted relative">
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors duration-300"></div>
        </div>
        
        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-lg line-clamp-1 text-foreground group-hover:text-primary transition-colors">
              {listing.title}
            </h3>
            <Badge variant="secondary" className="shrink-0 text-xs font-semibold">
              {listing.categories?.name || "Cits"}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {listing.description}
          </p>
          
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Cena</p>
              <p className="text-2xl font-bold text-foreground">
                €{listing.price}
              </p>
            </div>
            
            <div className="text-right">
              {averageRating !== null && (
                <div className="flex items-center gap-1 justify-end mb-1">
                  <Star className="w-4 h-4 fill-accent text-accent" />
                  <span className="text-sm font-bold">{averageRating.toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground">({reviewCount})</span>
                </div>
              )}
              <p className="text-xs text-muted-foreground font-medium">
                {listing.stock_quantity > 0 
                  ? `${listing.stock_quantity} pieejami` 
                  : "Izpārdots"}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};