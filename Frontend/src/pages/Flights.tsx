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
import { Plane, Calendar, MapPin, Clock } from "lucide-react";
import flightsBg from "@/assets/flights-bg.jpg";

const Flights = () => {
  const navigate = useNavigate();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [date, setDate] = useState("");
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!from || !to || !date) {
      alert("Please fill in all fields before searching!");
      return;
    }

    setLoading(true);
    setError("");
    setFlights([]);

    try {
      const response = await fetch("/api/flights/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: from.toUpperCase(),
          destination: to.toUpperCase(),
          departureDate: date,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData?.error || `Server error: ${response.status}`);
        return;
      }

      const data = await response.json();

      if (!data?.data || data.data.length === 0) {
        setError("No flights available for this route.");
      } else {
        setFlights(data.data);

        // ✅ UPDATED: SAVE FULL DETAILS TO LOCAL STORAGE
        // We take the first available flight result to represent the "details" for this route
        const topFlight = data.data[0];
        const newSearch = {
          destination: `${from.toUpperCase()} to ${to.toUpperCase()}`,
          name: `Airline: ${topFlight.itineraries?.[0]?.segments?.[0]?.carrierCode || "N/A"}`,
          price: topFlight.price?.total || "N/A",
          type: "flight",
          date: new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          timestamp: Date.now(),
        };

        const existing = JSON.parse(localStorage.getItem("recentSearches") || "[]");
        const filtered = existing.filter((s: any) => s.destination !== newSearch.destination);
        const updated = [newSearch, ...filtered].slice(0, 5);
        
        localStorage.setItem("recentSearches", JSON.stringify(updated));
      }
    } catch (err) {
      console.error("❌ Error fetching flights:", err);
      setError(err instanceof TypeError && err.message.includes('fetch') 
        ? "Unable to connect to the server. Please make sure the backend is running."
        : `Error: ${err.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = (flight: any) => {
    const itinerary = flight.itineraries?.[0];
    const segment = itinerary?.segments?.[0];
    const arrival = itinerary?.segments[itinerary?.segments.length - 1];

    navigate("/book-now?type=flight", {
      state: {
        bookingData: {
          title: `Flight to ${arrival?.arrival?.iataCode}`,
          description: `${segment?.departure?.iataCode} → ${arrival?.arrival?.iataCode}`,
          date: segment?.departure?.at ? new Date(segment.departure.at).toLocaleDateString() : date,
          price: flight.price?.total || "0",
          currency: flight.price?.currency || "$",
          type: "flight"
        }
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <DashboardSidebar />
        <main className="flex-1 bg-background">
          <div className="relative h-64 bg-cover bg-center" style={{ backgroundImage: `url(${flightsBg})` }}>
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-black/40"></div>
            <div className="relative z-10 h-full flex items-center px-6">
              <div className="container mx-auto">
                <h1 className="text-4xl font-bold text-white mb-2">Find Your Perfect Flight</h1>
                <p className="text-white/90 text-lg">Compare prices and book with confidence</p>
              </div>
            </div>
          </div>

          <div className="container mx-auto px-6 -mt-20 relative z-20 pb-12">
            <Card className="shadow-card-hover mb-8">
              <CardHeader>
                <CardTitle>Search Flights</CardTitle>
                <CardDescription>Find the best deals for your journey</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div className="space-y-2">
                    <Label htmlFor="from">From (IATA Code)</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="from" placeholder="e.g. JFK" value={from} onChange={(e) => setFrom(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="to">To (IATA Code)</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="to" placeholder="e.g. LHR" value={to} onChange={(e) => setTo(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Departure Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                </div>
                <Button variant="hero" size="lg" className="w-full md:w-auto" onClick={handleSearch} disabled={loading}>
                  <Plane className="mr-2 h-5 w-5" />
                  {loading ? "Searching..." : "Search Flights"}
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h2 className="text-2xl font-bold">Available Flights</h2>
              {error && <p className="text-red-500">{error}</p>}
              {loading && <p>Loading flights...</p>}
              {!loading && !error && flights.length === 0 && (
                <p className="text-muted-foreground">Enter your details and click “Search Flights” to view results.</p>
              )}
              {flights.map((flight, index) => {
                const itinerary = flight.itineraries?.[0];
                const segment = itinerary?.segments?.[0];
                const arrival = itinerary?.segments[itinerary?.segments.length - 1];
                return (
                  <Card key={index} className="shadow-card hover:shadow-card-hover transition-all group">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex-1 space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-xl font-semibold">Airline: {segment?.carrierCode || "N/A"}</h3>
                              <p className="text-sm text-muted-foreground">Duration: {itinerary?.duration || "N/A"}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-3xl font-bold text-primary">${flight.price?.total || "N/A"}</p>
                              <p className="text-sm text-muted-foreground">per person</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-6">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{segment?.departure?.iataCode || "N/A"}</p>
                                <p className="text-sm text-muted-foreground">{segment?.departure?.at || "N/A"}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">{itinerary?.duration || "—"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="font-medium">{arrival?.arrival?.iataCode || "N/A"}</p>
                                <p className="text-sm text-muted-foreground">{arrival?.arrival?.at || "N/A"}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="gradient" 
                          size="lg" 
                          className="md:w-auto group-hover:scale-105 transition-transform"
                          onClick={() => handleBookNow(flight)}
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
        </main>
      </div>
    </div>
  );
};

export default Flights;