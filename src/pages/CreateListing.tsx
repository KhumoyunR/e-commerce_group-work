import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";

export default function CreateListing() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [biddingEnabled, setBiddingEnabled] = useState(false);
  const [images, setImages] = useState<string[]>([]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages = Array.from(files).map(file => URL.createObjectURL(file));
      setImages(prev => [...prev, ...newImages].slice(0, 5));
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !description || !price || !category || images.length === 0) {
      toast.error("Please fill in all fields and upload at least one image");
      return;
    }

    const newListing = {
      id: Date.now().toString(),
      title,
      description,
      price: parseFloat(price),
      images,
      biddingEnabled,
      currentBid: biddingEnabled ? parseFloat(price) : undefined,
      bidsCount: 0,
      category,
    };

    // In a real app, this would save to a database
    const existingListings = JSON.parse(localStorage.getItem("listings") || "[]");
    localStorage.setItem("listings", JSON.stringify([...existingListings, newListing]));

    toast.success("Listing created successfully!");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">Izveidot Jaunu Sludinājumu</h1>
          <p className="text-muted-foreground">Aizpildi informāciju, lai publicētu savu preci</p>
        </div>

        <Card className="p-6 shadow-lg border-border">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="images">Attēli (līdz 5)</Label>
              <div className="grid grid-cols-5 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                    <img src={image} alt={`Upload ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                
                {images.length < 5 && (
                  <label className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary cursor-pointer flex items-center justify-center bg-muted/50 transition-colors">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Nosaukums</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="piem., Vintage āda jaka"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategorija</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="piem., Apģērbs, Tehnika, Mājai"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Apraksts</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Apraksti savu preci detalizēti..."
                rows={6}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">
                {biddingEnabled ? "Sākumcena" : "Cena"} (€)
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/10">
              <div className="space-y-0.5">
                <Label htmlFor="bidding">Ieslēgt Izsoli</Label>
                <p className="text-sm text-muted-foreground">
                  Ļauj pircējiem piedāvāt cenu par preci
                </p>
              </div>
              <Switch
                id="bidding"
                checked={biddingEnabled}
                onCheckedChange={setBiddingEnabled}
              />
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/")}
                className="flex-1"
              >
                Atcelt
              </Button>
              <Button type="submit" className="flex-1 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                Izveidot Sludinājumu
              </Button>
            </div>
          </form>
        </Card>
      </main>
    </div>
  );
}
