import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Flights from "./pages/Flights";
import Hotels from "./pages/Hotels";
import BookNow from "./pages/BookNow";
import Chat from "./pages/Chat";
import NotFound from "./pages/NotFound";
import Chatbot from "./components/Chatbot";
import AboutUs from "./pages/AboutUs";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Static Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/flights" element={<Flights />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/chat" element={<Chat />} />
          {/* ✅ ADD THIS ROUTE */}
      <Route path="/about" element={<AboutUs />} />
          {/* Booking Route - Must match navigate("/book-now") exactly */}
          <Route path="/book-now" element={<BookNow />} />

          {/* CATCH-ALL ROUTE 
              This must ALWAYS be the last Route in the list.
              If any URL doesn't match the paths above, this will show.
          */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        
        {/* Chatbot stays outside Routes so it persists across all pages */}
        <Chatbot />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;