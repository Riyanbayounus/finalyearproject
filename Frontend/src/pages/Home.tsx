import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Sparkles, Calendar, MapPin, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import heroImage from "@/assets/hero-travel.jpg";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Home = () => {
  const [destination, setDestination] = useState("");
  const [error, setError] = useState(""); 
  const navigate = useNavigate();

  const handleSearch = () => {
    // Convert to lowercase and remove all extra spaces
    const query = destination.toLowerCase().trim();
    setError(""); 

    if (!query) {
      setError("Please enter something to search.");
      return;
    }

    // UPDATED LOGIC: Use exact equality (===) instead of .includes()
    // This prevents "ai hshdjahs" from working.
    if (query === "flight" || query === "flights") {
      navigate("/flights");
    } 
    else if (query === "hotel" || query === "hotels") {
      navigate("/hotels");
    } 
    else if (query === "ai" || query === "ai assistant" || query === "assistant") {
      navigate("/chat");
    } 
    // If it's anything else (like 'abcdef' or 'ai hdsajkh'), show error
    else {
      setError("Invalid entry. Only 'flight', 'hotel', or 'ai' are accepted.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 gradient-hero"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background/20 backdrop-blur-sm border border-white/20 mb-4">
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium text-white">AI-Powered Travel Planning</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
              Your Perfect Trip
              <br />
              <span className="bg-gradient-to-r from-accent to-accent-light bg-clip-text text-transparent">
                Starts Here
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto">
              Discover, plan, and book your dream vacation with AI-powered recommendations
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mt-8">
              <div className={`flex flex-col sm:flex-row gap-3 p-3 bg-background rounded-2xl shadow-card-hover border-2 transition-all ${error ? 'border-destructive' : 'border-transparent'}`}>
                <div className="flex-1 flex items-center gap-3 px-4 py-2 bg-secondary rounded-lg">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Where do you want to go?"
                    value={destination}
                    onChange={(e) => {
                      setDestination(e.target.value);
                      if (error) setError(""); 
                    }}
                    className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-0 text-foreground"
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <Button 
                  variant="hero" 
                  size="lg" 
                  onClick={handleSearch}
                  className="bg-primary text-white hover:opacity-90"
                >
                  <Search className="h-5 w-5 mr-2" />
                  Search
                </Button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 mt-3 text-red-500 animate-in fade-in slide-in-from-top-1 px-2 justify-center">
                  <AlertCircle className="h-4 w-4" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}
            </div>

            {/* Restored Original Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Button 
                variant="hero" 
                size="lg" 
                onClick={() => navigate("/dashboard")}
                className="bg-accent hover:bg-accent/90 text-white font-bold px-8 shadow-lg transform transition hover:scale-105"
              >
                <Sparkles className="h-5 w-5 mr-2" />
                Get Started
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                onClick={() => navigate("/dashboard")}
                className="bg-background/80 backdrop-blur-sm border-white/20 text-white hover:bg-white hover:text-black"
              >
                <Calendar className="h-5 w-5 mr-2" />
                Explore Destinations
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;