import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ListChecks, Plus, Eye, X, AlertCircle } from "lucide-react";
import { format } from "date-fns";

interface RepairBooking {
  id: string;
  device_type: string;
  brand_model: string;
  issue_category: string;
  description: string;
  preferred_date: string;
  preferred_time: string;
  phone: string | null;
  service_method: string | null;
  status: "Submitted" | "In Progress" | "Completed" | "Cancelled";
  created_at: string;
}

const statusColors: Record<string, string> = {
  Submitted: "bg-info/10 text-info border-info/20",
  "In Progress": "bg-warning/10 text-warning border-warning/20",
  Completed: "bg-success/10 text-success border-success/20",
  Cancelled: "bg-destructive/10 text-destructive border-destructive/20",
};

const MyRepairs = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<RepairBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<RepairBooking | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("repair_bookings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error fetching repairs",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setBookings(data as RepairBooking[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);

    const { error } = await supabase
      .from("repair_bookings")
      .update({ status: "Cancelled" })
      .eq("id", bookingId);

    setCancellingId(null);

    if (error) {
      toast({
        title: "Failed to cancel",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Booking cancelled",
        description: "Your repair request has been cancelled.",
      });
      fetchBookings();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-lg mb-4">
              <ListChecks className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl font-bold">My Repairs</h1>
            <p className="text-muted-foreground mt-2">
              Track and manage your repair requests
            </p>
          </div>
          <Button variant="hero" asChild>
            <Link to="/book">
              <Plus className="mr-2 h-4 w-4" />
              New Repair
            </Link>
          </Button>
        </div>

        {/* Content */}
        {bookings.length === 0 ? (
          <div className="text-center py-16 card-gradient rounded-2xl shadow-md animate-fade-in-up">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold mb-2">
              No repairs yet
            </h2>
            <p className="text-muted-foreground mb-6">
              You haven't submitted any repair requests.
            </p>
            <Button variant="hero" asChild>
              <Link to="/book">Book Your First Repair</Link>
            </Button>
          </div>
        ) : (
          <div className="card-gradient rounded-2xl shadow-md overflow-hidden animate-fade-in-up">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Device</TableHead>
                    <TableHead className="hidden sm:table-cell">Issue</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.device_type}</p>
                          <p className="text-sm text-muted-foreground">
                            {booking.brand_model}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {booking.issue_category}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {format(new Date(booking.preferred_date), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={statusColors[booking.status]}
                        >
                          {booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedBooking(booking)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {booking.status === "Submitted" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancel(booking.id)}
                              disabled={cancellingId === booking.id}
                              className="text-destructive hover:text-destructive"
                            >
                              {cancellingId === booking.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <X className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Details Modal */}
        <Dialog
          open={!!selectedBooking}
          onOpenChange={() => setSelectedBooking(null)}
        >
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-display">Repair Details</DialogTitle>
              <DialogDescription>
                Booking ID: {selectedBooking?.id.slice(0, 8).toUpperCase()}
              </DialogDescription>
            </DialogHeader>
            {selectedBooking && (
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Device Type</p>
                    <p className="font-medium">{selectedBooking.device_type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Brand/Model</p>
                    <p className="font-medium">{selectedBooking.brand_model}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Issue Category</p>
                    <p className="font-medium">{selectedBooking.issue_category}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge
                      variant="outline"
                      className={statusColors[selectedBooking.status]}
                    >
                      {selectedBooking.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Preferred Date</p>
                    <p className="font-medium">
                      {format(new Date(selectedBooking.preferred_date), "PPP")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Preferred Time</p>
                    <p className="font-medium">{selectedBooking.preferred_time}</p>
                  </div>
                  {selectedBooking.phone && (
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-medium">{selectedBooking.phone}</p>
                    </div>
                  )}
                  {selectedBooking.service_method && (
                    <div>
                      <p className="text-sm text-muted-foreground">Service Method</p>
                      <p className="font-medium">{selectedBooking.service_method}</p>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="font-medium mt-1">{selectedBooking.description}</p>
                </div>
                <div className="text-sm text-muted-foreground pt-2 border-t">
                  Created: {format(new Date(selectedBooking.created_at), "PPP 'at' p")}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default MyRepairs;
