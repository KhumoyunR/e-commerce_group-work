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
              {listing.category}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2">
            {listing.description}
          </p>
          
          <div className="flex items-center justify-between pt-2 border-t border-border">
            {listing.biddingEnabled ? (
              <div>
                <p className="text-xs text-muted-foreground">Current bid</p>
                <p className="text-xl font-bold text-primary">
                  ${listing.currentBid || listing.price}
                </p>
                <p className="text-xs text-muted-foreground">
                  {listing.bidsCount || 0} bids
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs text-muted-foreground">Fixed price</p>
                <p className="text-xl font-bold text-foreground">
                  ${listing.price}
                </p>
              </div>
            )}
            
            {listing.biddingEnabled && listing.endTime && (
              <div className="text-right">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>Ends soon</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
};
