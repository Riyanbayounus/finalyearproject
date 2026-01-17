import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "@/components/DashboardSidebar";
import Navbar from "@/components/Navbar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Star, Calendar } from "lucide-react";
import hotelBg from "@/assets/hotel-bg.jpg";

const Hotels = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const handleSearch = async () => {
    if (!destination || !checkIn || !checkOut) {
      setError("Please enter destination, check-in, and check-out dates.");
      return;
    }

    if (new Date(checkOut) <= new Date(checkIn)) {
      setError("Check-out date must be at least one day after check-in.");
      return;
    }

    setLoading(true);
    setError("");
    setHotels([]);

    try {
      const response = await fetch("/api/hotels/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: destination.trim(),
          checkin: checkIn,
          checkout: checkOut,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail = data.errors?.[0]?.detail || data.error || "Failed to fetch hotels.";
        setError(detail);
        return;
      }

      const offers = data.data || [];

      if (offers.length === 0) {
        setError("No hotels available for the selected dates.");
      } else {
        setHotels(offers);

        // ✅ UPDATED: Save full details (Name, Price, Type) to Local Storage
        const topHotel = offers[0].hotel || offers[0];
        const topOffer = offers[0].offers?.[0];

        const newSearch = {
          destination: `Hotel in ${destination}`,
          name: topHotel.name, // Saved for "View Details"
          price: topOffer?.price?.total || "N/A", // Saved for "View Details"
          type: "hotel", // Identifying the type
          date: `${new Date(checkIn).toLocaleDateString()} - ${new Date(checkOut).toLocaleDateString()}`,
          timestamp: Date.now(),
        };

        const existing = JSON.parse(localStorage.getItem("recentSearches") || "[]");
        const filtered = existing.filter((s: any) => s.destination !== newSearch.destination);
        const updated = [newSearch, ...filtered].slice(0, 5);
        localStorage.setItem("recentSearches", JSON.stringify(updated));
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = (item: any) => {
    const hotel = item.hotel || item;
    const offer = item.offers?.[0];

    navigate("/book-now?type=hotel", {
      state: {
        bookingData: {
          title: hotel.name,
          subtitle: `${hotel.address?.cityName || "Hotel Stay"}, ${hotel.address?.countryCode || ""}`,
          date: `${checkIn} to ${checkOut}`,
          price: offer?.price?.total || "1200",
        },
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <DashboardSidebar />
        <main className="flex-1 bg-background">
          <div className="relative h-64 bg-cover bg-center" style={{ backgroundImage: `url(${hotelBg})` }}>
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/40"></div>
            <div className="relative z-10 h-full flex items-center px-6">
              <div className="container mx-auto">
                <h1 className="text-4xl font-bold text-white mb-2">Find Your Perfect Stay</h1>
                <p className="text-white/90 text-lg">From luxury resorts to cozy retreats</p>
              </div>
            </div>
          </div>

          <div className="container mx-auto px-6 -mt-20 relative z-20 pb-12">
            <Card className="shadow-card-hover mb-8">
              <CardHeader>
                <CardTitle>Search Hotels</CardTitle>
                <CardDescription>Plan your stay with real-time availability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div className="space-y-2">
                    <Label htmlFor="destination">Destination</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="destination" placeholder="City Name" value={destination} onChange={(e) => setDestination(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="checkin">Check-in</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="checkin" type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="checkout">Check-out</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="checkout" type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                </div>
                <Button variant="hero" size="lg" onClick={handleSearch} disabled={loading} className="w-full md:w-auto">
                  {loading ? "Searching..." : "Search Hotels"}
                </Button>
                {error && <p className="text-red-500 mt-4 p-3 bg-red-50 border border-red-200 rounded-md font-medium">{error}</p>}
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h2 className="text-2xl font-bold">{hotels.length > 0 ? "Available Hotels" : "Recommended Hotels"}</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hotels.map((item, index) => {
                  const hotel = item.hotel || item;
                  const offer = item.offers?.[0];
                  return (
                    <Card key={index} className="shadow-card hover:shadow-card-hover transition-all overflow-hidden">
                      <div className="h-48 bg-cover bg-center" style={{ backgroundImage: `url(${hotelBg})` }}>
                        <div className="h-full bg-black/20 flex items-end p-4">
                          <div className="bg-white/90 px-2 py-1 rounded flex items-center gap-1">
                            <Star className="h-3 w-3 fill-accent text-accent" />
                            <span className="text-xs font-bold">{hotel.rating || "4.0"}</span>
                          </div>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-bold text-lg truncate">{hotel.name}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{hotel.address?.cityName}, {hotel.address?.countryCode}</p>
                        <div className="flex justify-between items-center">
                          <p className="text-xl font-bold text-primary">${offer?.price?.total || "N/A"}</p>
                          <Button 
                            size="sm" 
                            variant="gradient"
                            onClick={() => handleBookNow(item)}
                          >
                            Book Now
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Hotels;