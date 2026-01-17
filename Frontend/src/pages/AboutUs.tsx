import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Users, Target, Heart, Globe } from "lucide-react";

const AboutUs = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              About <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">TripGo</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We're on a mission to make travel planning effortless, personalized, and unforgettable using the power of AI.
            </p>
          </div>
        </section>

        {/* Our Story */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold mb-6 text-center">Our Story</h2>
              <p className="text-muted-foreground mb-4">
                TripGo was born from a simple frustration: planning the perfect trip shouldn't take hours of research across dozens of websites. Our founders, avid travelers themselves, envisioned a platform where AI could do the heavy lifting while keeping the experience personal and exciting.
              </p>
              <p className="text-muted-foreground mb-4">
                Founded in 2024, we've grown from a small startup to a trusted travel companion for thousands of adventurers worldwide. Our AI-powered platform combines cutting-edge technology with deep travel expertise to create personalized itineraries that match your style, budget, and dreams.
              </p>
              <p className="text-muted-foreground">
                Today, we're proud to help travelers discover hidden gems, book seamless trips, and create memories that last a lifetime.
              </p>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold mb-12 text-center">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Customer First</h3>
                <p className="text-sm text-muted-foreground">Every decision we make starts with our travelers in mind.</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Innovation</h3>
                <p className="text-sm text-muted-foreground">We push boundaries to create smarter travel solutions.</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Passion</h3>
                <p className="text-sm text-muted-foreground">We love travel as much as you do, and it shows in our work.</p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Globe className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Sustainability</h3>
                <p className="text-sm text-muted-foreground">We promote responsible travel for a better world.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">Meet Our Team</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              We're a diverse team of travel enthusiasts, engineers, and dreamers united by our love for exploration and innovation.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="p-6 rounded-xl bg-card border">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent" />
                <h3 className="font-semibold">Muhammad Musab</h3>
                <p className="text-sm text-muted-foreground">CEO & Founder</p>
              </div>
              <div className="p-6 rounded-xl bg-card border">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent" />
                <h3 className="font-semibold">Usama Ahmed</h3>
                <p className="text-sm text-muted-foreground">CTO & Co-Founder</p>
              </div>
              <div className="p-6 rounded-xl bg-card border">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent" />
                <h3 className="font-semibold">Riyan Bayounus</h3>
                <p className="text-sm text-muted-foreground">Head of Product</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AboutUs;
