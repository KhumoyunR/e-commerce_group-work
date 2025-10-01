import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  biddingEnabled: boolean;
  currentBid?: number;
  bidsCount?: number;
  endTime?: string;
  category: string;
}

interface ListingCardProps {
  listing: Listing;
}

export const ListingCard = ({ listing }: ListingCardProps) => {
  return (
    <Link to={`/listing/${listing.id}`} className="block group">
      <Card className="overflow-hidden border-border hover:border-primary/50 transition-all duration-300 hover:shadow-xl bg-gradient-to-b from-card to-card/95">
        <div className="aspect-square overflow-hidden bg-muted relative">
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg line-clamp-1 text-foreground">
              {listing.title}
            </h3>
            <Badge variant="secondary" className="shrink-0 text-xs">
              {listing.category}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2">
            {listing.description}
          </p>
          
          <div className="flex items-center justify-between pt-2 border-t border-border">
            {listing.biddingEnabled ? (
              <div>
                <p className="text-xs text-muted-foreground">Pašreizējā likme</p>
                <p className="text-xl font-bold text-primary">
                  €{listing.currentBid || listing.price}
                </p>
                <p className="text-xs text-muted-foreground">
                  {listing.bidsCount || 0} likmes
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs text-muted-foreground">Fiksēta cena</p>
                <p className="text-xl font-bold text-foreground">
                  €{listing.price}
                </p>
              </div>
            )}
            
            {listing.biddingEnabled && listing.endTime && (
              <div className="text-right">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>Beidzas drīz</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
};
