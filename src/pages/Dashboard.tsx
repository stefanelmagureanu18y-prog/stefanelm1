import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Wrench, ListChecks, Loader2 } from "lucide-react";

const Dashboard = () => {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Welcome Section */}
        <div className="mb-12 animate-fade-in">
          <h1 className="font-display text-4xl font-bold mb-2">
            Welcome, <span className="text-gradient-accent">{firstName}</span>!
          </h1>
          <p className="text-muted-foreground text-lg">
            What would you like to do today?
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Book Repair Card */}
          <div className="group card-gradient rounded-2xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in-up">
            <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl accent-gradient shadow-accent">
              <Wrench className="h-8 w-8 text-accent-foreground" />
            </div>
            <h2 className="font-display text-2xl font-semibold mb-3">
              Book a Repair
            </h2>
            <p className="text-muted-foreground mb-6">
              Submit a new repair request for your phone, laptop, tablet, or any
              other device.
            </p>
            <Button variant="hero" size="lg" asChild>
              <Link to="/book">Book Now</Link>
            </Button>
          </div>

          {/* My Repairs Card */}
          <div
            className="group card-gradient rounded-2xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-fade-in-up"
            style={{ animationDelay: "100ms" }}
          >
            <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg">
              <ListChecks className="h-8 w-8 text-primary-foreground" />
            </div>
            <h2 className="font-display text-2xl font-semibold mb-3">
              My Repairs
            </h2>
            <p className="text-muted-foreground mb-6">
              View and track the status of all your repair requests in one
              place.
            </p>
            <Button variant="default" size="lg" asChild>
              <Link to="/repairs">View Repairs</Link>
            </Button>
          </div>
        </div>

        {/* Quick Stats - placeholder for future enhancement */}
        <div className="mt-12 rounded-2xl bg-secondary/50 p-6 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          <p className="text-center text-muted-foreground">
            Need help? Contact our support team for assistance with your repairs.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
