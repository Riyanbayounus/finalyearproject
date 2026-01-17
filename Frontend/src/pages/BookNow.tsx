import { useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { ArrowLeft, CreditCard, Shield, Plane, Hotel, MapPin, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

const BookNow = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const bookingType = searchParams.get("type") || "flight";
  const { bookingData } = location.state || {};

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    billingAddress: "",
  });

  const [isProcessing, setIsProcessing] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // Logic for auto-formatting Credit Card (adds spaces)
    if (name === "cardNumber") {
      const val = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
      const matches = val.match(/\d{4,16}/g);
      const match = (matches && matches[0]) || "";
      const parts = [];
      for (let i = 0, len = match.length; i < len; i += 4) {
        parts.push(match.substring(i, i + 4));
      }
      setFormData({ ...formData, [name]: parts.length ? parts.join(" ") : val });
      return;
    }

    // Logic for auto-formatting Expiry Date
    if (name === "expiryDate") {
      const val = value.replace(/\D/g, "").slice(0, 4);
      if (val.length >= 3) {
        setFormData({ ...formData, [name]: `${val.slice(0, 2)}/${val.slice(2)}` });
        return;
      }
    }

    setFormData({ ...formData, [name]: value });
  };

  const bookingDetails = {
    flight: {
      icon: Plane,
      title: bookingData?.title || "Flight to LHR",
      subtitle: bookingData?.description || "KHI → LHR",
      date: bookingData?.date || "Jan 9, 2026",
      price: parseFloat(bookingData?.price) || 412.41,
      taxes: 62,
    },
    hotel: {
      icon: Hotel,
      title: bookingData?.title || "Hotel in Paris",
      subtitle: bookingData?.subtitle || "Luxury Stay",
      date: bookingData?.date || "Jan 9-10, 2026",
      price: parseFloat(bookingData?.price) || 1200,
      taxes: 180,
    }
  };

  const details = bookingDetails[bookingType as keyof typeof bookingDetails] || bookingDetails.flight;
  const total = details.price + details.taxes;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    // Step 1: Trigger HTML5 Validation
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity();
      return;
    }

    setIsProcessing(true);

    const bookingPayload = {
      type: bookingType,
      travelerInfo: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
      },
      bookingSummary: {
        title: details.title,
        date: details.date,
        totalAmount: total,
      },
    };

    try {
      const response = await fetch('http://localhost:5000/api/bookings/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload),
      });

      if (response.ok) {
        toast({ title: "Booking Confirmed! 🎉", description: "Validated data saved to MongoDB." });
        navigate("/dashboard");
      } else {
        throw new Error("Server Error");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Database Error",
        description: "Could not save booking. Check your backend connection.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate(-1)} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Lock className="h-4 w-4 text-emerald-500" /> Secure Checkout
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Confirm Your Travel</h1>

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              
              {/* TRAVELER DETAILS WITH REGEX */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Traveler Details</CardTitle>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input 
                      id="firstName" name="firstName" placeholder="John" 
                      value={formData.firstName} onChange={handleInputChange} 
                      required pattern="^[A-Za-z]{2,30}$" title="Letters only, 2-30 characters"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input 
                      id="lastName" name="lastName" placeholder="Doe" 
                      value={formData.lastName} onChange={handleInputChange} 
                      required pattern="^[A-Za-z]{2,30}$" title="Letters only, 2-30 characters"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                      id="email" name="email" type="email" placeholder="john@example.com" 
                      value={formData.email} onChange={handleInputChange} required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input 
                      id="phone" name="phone" placeholder="10-15 digits" 
                      value={formData.phone} onChange={handleInputChange} 
                      required pattern="^\d{10,15}$" title="Please enter 10-15 digits"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* PAYMENT DETAILS WITH REGEX */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Payment Method</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Card Number</Label>
                    <Input 
                      id="cardNumber" name="cardNumber" placeholder="0000 0000 0000 0000" 
                      value={formData.cardNumber} onChange={handleInputChange} 
                      required pattern="^(\d{4}\s){3}\d{4}$|^\d{16}$" title="Enter a 16-digit card number"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="expiryDate">Expiry (MM/YY)</Label>
                      <Input 
                        id="expiryDate" name="expiryDate" placeholder="MM/YY" 
                        value={formData.expiryDate} onChange={handleInputChange} 
                        required pattern="^(0[1-9]|1[0-2])\/([2-9][0-9])$" title="MM/YY format (future dates only)"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvv">CVV</Label>
                      <Input 
                        id="cvv" name="cvv" placeholder="123" 
                        value={formData.cvv} onChange={handleInputChange} 
                        required pattern="^\d{3,4}$" maxLength={4} title="3 or 4 digits"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="billingAddress">Billing Address</Label>
                    <Input 
                      id="billingAddress" name="billingAddress" placeholder="Full street address" 
                      value={formData.billingAddress} onChange={handleInputChange} 
                      required minLength={10} title="Please enter a complete address"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* SIDEBAR SUMMARY */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24 border-primary/20 bg-primary/[0.02]">
                <CardHeader><CardTitle>Price Details</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <details.icon className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-bold text-sm">{details.title}</p>
                      <p className="text-xs text-muted-foreground">{details.date}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2 text-sm font-medium">
                    <div className="flex justify-between"><span>Base Fare</span><span>${details.price.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Fees</span><span>${details.taxes.toFixed(2)}</span></div>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-xl text-primary">
                    <span>Total</span><span>${total.toFixed(2)}</span>
                  </div>
                  <Button type="submit" className="w-full h-12 text-lg shadow-lg bg-[#248a88] hover:bg-[#1b6b69]" disabled={isProcessing}>
                    {isProcessing ? "Authorizing..." : "Confirm & Pay"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default BookNow;