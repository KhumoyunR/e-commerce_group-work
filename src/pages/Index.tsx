import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { ListingCard, type Listing } from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Shield, TrendingUp, Users, Sparkles } from "lucide-react";

const SAMPLE_LISTINGS: Listing[] = [
  {
    id: "1",
    title: "iPhone 14 Pro Max 256GB",
    description: "Kā jauns, lietots 3 mēnešus. Oriģinālā kaste, visi piederumi. Garantija spēkā.",
    price: 899,
    images: ["https://images.unsplash.com/photo-1678685888221-cda773a3dcdb?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 920,
    bidsCount: 15,
    category: "Tehnika",
  },
  {
    id: "2",
    title: "Dizaina krēsls Nordic",
    description: "Skandināvu dizaina krēsls, pelēka auduma apdare. Perfekts stāvoklis.",
    price: 120,
    images: ["https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80"],
    biddingEnabled: false,
    category: "Mēbeles",
  },
  {
    id: "3",
    title: "MacBook Air M2 2023",
    description: "Jauns, nelietots. 13 collu ekrāns, 256GB, Space Gray. Oriģinālā iepakojumā.",
    price: 1199,
    images: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 1150,
    bidsCount: 8,
    category: "Tehnika",
  },
  {
    id: "4",
    title: "Sony PlayStation 5",
    description: "PS5 ar 2 kontrolieriem un 5 spēlēm. Lietots 6 mēnešus, izcils stāvoklis.",
    price: 450,
    images: ["https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 475,
    bidsCount: 22,
    category: "Tehnika",
  },
  {
    id: "5",
    title: "Vintage āda jaka",
    description: "Autentiska 80-to gadu āda jaka. Lielisks stāvoklis, unikāls dizains.",
    price: 180,
    images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 195,
    bidsCount: 12,
    category: "Apģērbs",
  },
  {
    id: "6",
    title: "Kafijas automāts DeLonghi",
    description: "Premium kafijas automāts ar piena putotāju. Kā jauns, reti lietots.",
    price: 320,
    images: ["https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&q=80"],
    biddingEnabled: false,
    category: "Mājai",
  },
  {
    id: "7",
    title: "Canon EOS R6 + objektīvs",
    description: "Profesionāla fotokamera ar 24-105mm objektīvu. Komplektā soma un aksesuāri.",
    price: 2100,
    images: ["https://images.unsplash.com/photo-1606988299160-e65a8c18ed47?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 2050,
    bidsCount: 18,
    category: "Tehnika",
  },
  {
    id: "8",
    title: "Roku darba keramikas vāze",
    description: "Unikāla mākslas vāze no vietējā keramiķa. Skaists glazūras dekors.",
    price: 65,
    images: ["https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80"],
    biddingEnabled: false,
    category: "Māksla",
  },
  {
    id: "9",
    title: "Kalnu velosipēds Trek",
    description: "Oglekļa rāmis, pilna piekare. Lietots 1 sezonu, regulāri apkalpots.",
    price: 1200,
    images: ["https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 1150,
    bidsCount: 6,
    category: "Sports",
  },
  {
    id: "10",
    title: "Ģimenes telts 6 personām",
    description: "Luksusa kempinga telts ar 3 istabām. Lietota 2 reizes, praktiski jauna.",
    price: 380,
    images: ["https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=800&q=80"],
    biddingEnabled: false,
    category: "Sports",
  },
  {
    id: "11",
    title: "Nike Air Jordan 1 (43 izmērs)",
    description: "Limitēta izdevuma sporta apavi. Autentiski, ar oriģinālo kasti.",
    price: 220,
    images: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 245,
    bidsCount: 28,
    category: "Apģērbs",
  },
  {
    id: "12",
    title: "Dārza mēbeļu komplekts",
    description: "Teakoka galds + 6 krēsli. Izturīgs pret laikapstākļiem, labi saglabājies.",
    price: 450,
    images: ["https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80"],
    biddingEnabled: false,
    category: "Mēbeles",
  },
  {
    id: "13",
    title: "Elektriskais skūteris Xiaomi",
    description: "Mi Electric Scooter Pro 2. Maksimālais ātrums 25km/h, braukšanas attālums 45km.",
    price: 380,
    images: ["https://images.unsplash.com/photo-1593234167334-0c7b0e2e7ae4?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 395,
    bidsCount: 11,
    category: "Transports",
  },
  {
    id: "14",
    title: "Rolex Submariner (replika)",
    description: "Augstas kvalitātes replika ar automātisko mehānismu. Tērauds, safīra stikls.",
    price: 150,
    images: ["https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&q=80"],
    biddingEnabled: false,
    category: "Aksesuāri",
  },
  {
    id: "15",
    title: "Gaming PC (RTX 4070)",
    description: "Jaudīgs spēļu dators: i7-13700K, RTX 4070, 32GB RAM, 1TB NVMe SSD. RGB apgaismojums.",
    price: 1650,
    images: ["https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=800&q=80"],
    biddingEnabled: true,
    currentBid: 1600,
    bidsCount: 9,
    category: "Tehnika",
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
      <section className="relative py-20 px-4 bg-gradient-to-br from-primary/10 via-background to-secondary/10 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDEyOCwxMjgsMTI4LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40"></div>
        
        <div className="container mx-auto text-center max-w-4xl relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">Latvijas lielākā tirgus platforma</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-6 leading-tight">
            Pērc un Pārdod
            <span className="block bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent mt-2">
              Bez Starpniekiem
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Atklāj unikālas preces vai pievieno savus sludinājumus. 
            Pievienojies tūkstošiem pircēju un pārdevēju mūsu uzticamajā kopienā.
          </p>
          
          <div className="flex flex-wrap gap-4 justify-center mb-12">
            <Button size="lg" className="text-lg px-8 shadow-lg hover:shadow-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
              Sākt Meklēšanu
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 shadow-md">
              Pārdot Preci
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-card/50 backdrop-blur border border-border">
              <Shield className="h-6 w-6 text-primary" />
              <div className="text-left">
                <p className="font-semibold text-foreground">Drošs darījums</p>
                <p className="text-sm text-muted-foreground">100% aizsargāts</p>
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-card/50 backdrop-blur border border-border">
              <Users className="h-6 w-6 text-secondary" />
              <div className="text-left">
                <p className="font-semibold text-foreground">50,000+ lietotāji</p>
                <p className="text-sm text-muted-foreground">Aktīva kopiena</p>
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-3 p-4 rounded-xl bg-card/50 backdrop-blur border border-border">
              <TrendingUp className="h-6 w-6 text-accent" />
              <div className="text-left">
                <p className="font-semibold text-foreground">1000+ darījumi</p>
                <p className="text-sm text-muted-foreground">Katru nedēļu</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Listings Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Jaunie Sludinājumi</h2>
            <p className="text-muted-foreground">Atrod savu nākamo iegādi starp {listings.length} sludinājumiem</p>
          </div>
        </div>

        <div className="mb-8">
          <Tabs value={filter} onValueChange={setFilter} className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-3 bg-muted/50">
              <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Visi Sludinājumi
              </TabsTrigger>
              <TabsTrigger value="auction" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Izsoles
              </TabsTrigger>
              <TabsTrigger value="fixed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Pirkt Tagad
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {filteredListings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">Nav atrasti sludinājumi. Esi pirmais, kas pievieno sludinājumu!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 backdrop-blur mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-muted-foreground">
            <p>© 2024 Tirgus.lv - Visas tiesības aizsargātas</p>
            <p className="text-sm mt-2">Drošs un uzticams tirgus Latvijā</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
