import { useEffect, useState } from "react";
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
import { Calendar, MapPin, DollarSign, TrendingUp, History, Plane, Hotel, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [bookingCount, setBookingCount] = useState(0); // Added for dynamic counts

  // ✅ UPDATED: Fetch data from MongoDB via your Backend API
  const loadData = async () => {
    // 1. Load Searches from LocalStorage (Search is still local)
    const savedSearches = localStorage.getItem("recentSearches");
    setRecentSearches(savedSearches ? JSON.parse(savedSearches) : []);

    try {
      // 2. Load Bookings from MongoDB
      const response = await fetch('http://localhost:5000/api/bookings/all');
      if (response.ok) {
        const bookings = await response.json();
        
        // 3. Calculate total amount spent from database entries
        const total = bookings.reduce((sum: number, b: any) => 
          sum + (b.bookingSummary?.totalAmount || 0), 0
        );
        
        setTotalSpent(total);
        setBookingCount(bookings.length);
      }
    } catch (error) {
      console.error("Failed to fetch MongoDB stats:", error);
      // Fallback to 0 if server is down
      setTotalSpent(0);
      setBookingCount(0);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ✅ UPDATED: Reset function to handle both local and database (optional)
  const resetAllStats = () => {
    localStorage.removeItem("recentSearches");
    setRecentSearches([]);
    // Note: To clear MongoDB, you'd need a DELETE route. 
    // For now, we just reset the local view state.
    setTotalSpent(0);
    setBookingCount(0);
    toast({
      title: "View Reset",
      description: "Local history cleared. Database records remain secure.",
    });
  };

  const clearHistory = () => {
    localStorage.removeItem("recentSearches");
    setRecentSearches([]);
    toast({ title: "History Cleared" });
  };

  const destinationCount = recentSearches.length; 
  // Calculate savings based on real total
  const savedAmount = totalSpent * 0.20;

  const stats = [
    { icon: Calendar, label: "Upcoming Trips", value: bookingCount.toString(), color: "text-primary" },
    { icon: MapPin, label: "Destinations", value: destinationCount.toString(), color: "text-accent" },
    { icon: DollarSign, label: "Total Spent", value: `$${totalSpent.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`, color: "text-green-600" },
    { icon: TrendingUp, label: "Saved (20%)", value: `$${savedAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`, color: "text-purple-600" },
  ];

  const handleViewDetails = (search: any) => {
    toast({
      title: search.type === "flight" ? "✈️ Flight Search Details" : "🏨 Hotel Search Details",
      description: (
        <div className="mt-2 space-y-3 text-sm w-full min-w-[280px]">
          <p><strong>Route/Location:</strong> {search.destination}</p>
          <p><strong>Specific:</strong> {search.name || "N/A"}</p>
          <p><strong>Date:</strong> {search.date}</p>
          <div className="pt-3 border-t border-border mt-3">
            <div className="flex items-center justify-between w-full gap-4">
              <span className="font-bold text-primary text-lg whitespace-nowrap">
                Price: ${search.price || "N/A"}
              </span>
              <Button size="sm" className="shrink-0 px-4" onClick={() => navigate(search.type === 'flight' ? '/flights' : '/hotels')}>
                 Search Again
              </Button>
            </div>
          </div>
        </div>
      ),
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <DashboardSidebar />
        <main className="flex-1 p-6 md:p-8 bg-background">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-3xl font-bold mb-2">Welcome back, Traveler!</h1>
                <p className="text-muted-foreground">Here's your travel overview</p>
              </div>
              <Button variant="outline" size="sm" className="text-destructive border-destructive hover:bg-destructive/10" onClick={resetAllStats}>
                <Trash2 className="mr-2 h-4 w-4" /> Reset View
              </Button>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <Card key={index} className="shadow-card hover:shadow-card-hover transition-all">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.label}</CardTitle>
                    <stat.icon className={cn("h-5 w-5", stat.color)} />
                  </CardHeader>
                  <CardContent><div className="text-2xl font-bold">{stat.value}</div></CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Actions Card */}
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Start planning your next adventure</CardDescription>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                <Button variant="gradient" className="w-full" onClick={() => navigate("/flights")}><Plane className="mr-2 h-4 w-4" /> Book Flight</Button>
                <Button variant="default" className="w-full" onClick={() => navigate("/hotels")}><Hotel className="mr-2 h-4 w-4" /> Find Hotel</Button>
                <Button variant="hero" className="w-full" onClick={() => navigate("/chat")}>Ask AI Assistant</Button>
              </CardContent>
            </Card>

            {/* Recent Searches Card */}
            <Card className="shadow-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Searches</CardTitle>
                  <CardDescription>Your latest travel queries</CardDescription>
                </div>
                {recentSearches.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearHistory}>Clear History</Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentSearches.length > 0 ? (
                    recentSearches.map((search, index) => (
                      <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors">
                        <div className="flex items-center gap-3">
                          {search.type === "flight" ? <Plane className="h-5 w-5 text-primary" /> : <Hotel className="h-5 w-5 text-accent" />}
                          <div><p className="font-medium">{search.destination}</p><p className="text-sm text-muted-foreground">{search.date}</p></div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetails(search)}>View Details</Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      <History className="mx-auto h-8 w-8 opacity-20 mb-2" /><p>No recent searches yet.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;