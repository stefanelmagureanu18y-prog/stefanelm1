import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { Wrench, Menu, X, Shield } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useUserRole();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors hover:text-accent ${
        isActive(to) ? "text-accent" : "text-foreground/80"
      }`}
      onClick={() => setMobileMenuOpen(false)}
    >
      {children}
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 glass border-b">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Wrench className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold text-primary">
              StefanelM
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className={`flex items-center gap-1 text-sm font-medium transition-colors hover:text-accent ${
                      isActive("/admin") ? "text-accent" : "text-foreground/80"
                    }`}
                  >
                    <Shield className="h-4 w-4" />
                    Admin
                  </Link>
                )}
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/book">Book Repair</NavLink>
                <NavLink to="/repairs">My Repairs</NavLink>
              </>
            ) : (
              <NavLink to="/">Home</NavLink>
            )}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Button variant="outline" onClick={handleSignOut}>
                Logout
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/login">Login</Link>
                </Button>
                <Button variant="hero" asChild>
                  <Link to="/register">Register</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t animate-fade-in">
            <div className="flex flex-col gap-4">
              {user ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className={`flex items-center gap-1 text-sm font-medium transition-colors hover:text-accent ${
                        isActive("/admin") ? "text-accent" : "text-foreground/80"
                      }`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Shield className="h-4 w-4" />
                      Admin
                    </Link>
                  )}
                  <NavLink to="/dashboard">Dashboard</NavLink>
                  <NavLink to="/book">Book Repair</NavLink>
                  <NavLink to="/repairs">My Repairs</NavLink>
                  <Button variant="outline" onClick={handleSignOut} className="w-full">
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <NavLink to="/">Home</NavLink>
                  <div className="flex flex-col gap-2 pt-2">
                    <Button variant="ghost" asChild className="w-full">
                      <Link to="/login">Login</Link>
                    </Button>
                    <Button variant="hero" asChild className="w-full">
                      <Link to="/register">Register</Link>
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
