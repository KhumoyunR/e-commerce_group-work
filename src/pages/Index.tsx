import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { ListingCard } from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Index() {
  const [listings, setListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchListings();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name");
    
    if (error) {
      console.error("Error fetching categories:", error);
      return;
    }
    
    setCategories(data || []);
  };

  const fetchListings = async () => {
    setLoading(true);
    
    let query = supabase
      .from("listings")
      .select(`
        *,
        categories (
          id,
          name,
          slug
        )
      `)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (selectedCategory !== "all") {
      query = query.eq("category_id", selectedCategory);
    }

    const { data, error } = await query;
    
    if (error) {
      console.error("Error fetching listings:", error);
      toast.error("Neizdevās ielādēt sludinājumus");
      setLoading(false);
      return;
    }
    
    setListings(data || []);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-24 px-4 bg-[image:var(--gradient-hero)]">
        <div className="container mx-auto text-center max-w-4xl">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight tracking-tight">
            Pērc un pārdod visu vienuviet
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 font-medium">
            Atklāj tūkstošiem jaunu un unikālu produktu vai izvieto savējos!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button size="lg" className="text-base font-semibold px-8 py-6 rounded-xl uppercase tracking-wide hover:shadow-[var(--shadow-hover)] transition-all" asChild>
              <a href="#listings">Apskatīt piedāvājumus</a>
            </Button>
            <Button size="lg" variant="secondary" className="text-base font-semibold px-8 py-6 rounded-xl uppercase tracking-wide hover:shadow-[var(--shadow-hover)] transition-all" asChild>
              <Link to="/create">Izveidot sludinājumu</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Listings Section */}
      <main id="listings" className="container mx-auto px-4 py-16">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold text-foreground mb-4 tracking-tight">Jaunākie piedāvājumi</h2>
          <p className="text-muted-foreground text-lg italic">
            "Tavs nākamais pirkums var būt tikai viena klikšķa attālumā."
          </p>
        </div>
        
        <div className="mb-8 flex justify-center">
          <div className="flex gap-4 items-center w-full sm:w-auto">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[240px] rounded-lg">
                <SelectValue placeholder="Visas Kategorijas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Visas Kategorijas</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">Ielādē sludinājumus...</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg mb-4">Sludinājumi nav atrasti.</p>
            <Button asChild>
              <Link to="/create">Izveidot Pirmo Sludinājumu</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-muted py-12 mt-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-muted-foreground">
            <div className="text-center md:text-left">
              <p className="font-semibold text-foreground mb-2">Pērc un Pārdod</p>
              <p className="text-sm">Tavs uzticamais tirgus kopš 2025</p>
            </div>
            <div className="flex gap-8 text-sm">
              <a href="#" className="hover:text-primary transition-colors">Par mums</a>
              <a href="#" className="hover:text-primary transition-colors">Privātuma politika</a>
              <a href="#" className="hover:text-primary transition-colors">Palīdzība</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}