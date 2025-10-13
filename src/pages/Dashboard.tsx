import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Package, ShoppingBag, User as UserIcon } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<any[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    
    fetchUserData();
  }, [user, navigate]);

  const fetchUserData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    // Fetch user roles
    const { data: rolesData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);
    
    if (rolesData) {
      setRoles(rolesData.map(r => r.role));
    }
    
    // Fetch user listings
    const { data: listingsData } = await supabase
      .from("listings")
      .select(`
        *,
        categories (name)
      `)
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });
    
    if (listingsData) {
      setListings(listingsData);
    }
    
    setLoading(false);
  };

  const handleBecomeSeller = async () => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: user.id, role: "seller" });
      
      if (error) throw error;
      
      toast.success("You are now a seller! You can create listings.");
      fetchUserData();
    } catch (error: any) {
      if (error.code === "23505") {
        toast.info("You are already a seller");
      } else {
        toast.error("Failed to become a seller");
      }
    }
  };

  const isSeller = roles.includes("seller");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Manage your listings and profile</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{listings.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Listings</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {listings.filter(l => l.is_active).length}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Account Type</CardTitle>
              <UserIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isSeller ? "Seller" : "Buyer"}
              </div>
            </CardContent>
          </Card>
        </div>

        {!isSeller && (
          <Card className="mb-8 border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle>Become a Seller</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Start selling your items on the marketplace. Create listings and reach thousands of buyers.
              </p>
              <Button onClick={handleBecomeSeller}>
                Become a Seller
              </Button>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="listings" className="w-full">
          <TabsList>
            <TabsTrigger value="listings">My Listings</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>
          
          <TabsContent value="listings" className="mt-6">
            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : listings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Package className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">No listings yet</p>
                  {isSeller && (
                    <Button onClick={() => navigate("/create")}>
                      Create Your First Listing
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {listings.map((listing) => (
                  <Card key={listing.id}>
                    <CardContent className="flex items-center gap-4 p-4">
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{listing.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {listing.categories?.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold">${listing.price}</p>
                        <p className="text-sm text-muted-foreground">
                          {listing.stock_quantity} in stock
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/listing/${listing.id}`)}
                      >
                        View
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="orders" className="mt-6">
            <Button onClick={() => navigate("/orders")} className="mb-4">
              View All Orders
            </Button>
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ShoppingBag className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Check your order history and track deliveries</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
