import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Wrench,
  Users,
  ClipboardList,
  Eye,
  RefreshCw,
} from "lucide-react";
import { format } from "date-fns";

interface RepairBooking {
  id: string;
  user_id: string;
  device_type: string;
  brand_model: string;
  issue_category: string;
  description: string;
  preferred_date: string;
  preferred_time: string;
  phone: string | null;
  service_method: string | null;
  status: string;
  created_at: string;
}

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  created_at: string;
}

type BookingStatus = "Submitted" | "In Progress" | "Completed" | "Cancelled";
const statusOptions: BookingStatus[] = ["Submitted", "In Progress", "Completed", "Cancelled"];

const getStatusVariant = (status: string) => {
  switch (status) {
    case "Submitted":
      return "secondary";
    case "In Progress":
      return "default";
    case "Completed":
      return "outline";
    case "Cancelled":
      return "destructive";
    default:
      return "secondary";
  }
};

const AdminDashboard = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<RepairBooking[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<RepairBooking | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch all bookings
    const { data: bookingsData, error: bookingsError } = await supabase
      .from("repair_bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (!bookingsError && bookingsData) {
      setBookings(bookingsData);
    }

    // Fetch all users
    const { data: usersData, error: usersError } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (!usersError && usersData) {
      setUsers(usersData);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (bookingId: string, newStatus: BookingStatus) => {
    const { error } = await supabase
      .from("repair_bookings")
      .update({ status: newStatus })
      .eq("id", bookingId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Status Updated",
        description: `Booking status changed to ${newStatus}`,
      });
      fetchData();
    }
  };

  const getUserName = (userId: string) => {
    const user = users.find((u) => u.user_id === userId);
    return user?.full_name || "Unknown";
  };

  const getUserEmail = (userId: string) => {
    const user = users.find((u) => u.user_id === userId);
    return user?.email || "Unknown";
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  const firstName = profile?.full_name?.split(" ")[0] || "Admin";

  return (
    <div className="min-h-[calc(100vh-4rem)] py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold mb-1">
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground">
                Welcome back, <span className="text-accent">{firstName}</span>
              </p>
            </div>
            <Button onClick={fetchData} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <div className="card-gradient rounded-xl p-6 shadow-md animate-fade-in-up">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl accent-gradient flex items-center justify-center">
                <ClipboardList className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Bookings</p>
                <p className="text-2xl font-bold">{bookings.length}</p>
              </div>
            </div>
          </div>
          <div className="card-gradient rounded-xl p-6 shadow-md animate-fade-in-up" style={{ animationDelay: "50ms" }}>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
                <Users className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{users.length}</p>
              </div>
            </div>
          </div>
          <div className="card-gradient rounded-xl p-6 shadow-md animate-fade-in-up" style={{ animationDelay: "100ms" }}>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center">
                <Wrench className="h-6 w-6 text-secondary-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">
                  {bookings.filter((b) => b.status === "In Progress").length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* All Bookings Table */}
        <div className="card-gradient rounded-2xl shadow-md overflow-hidden animate-fade-in-up" style={{ animationDelay: "150ms" }}>
          <div className="p-6 border-b">
            <h2 className="font-display text-xl font-semibold">All Repair Bookings</h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Device</TableHead>
                  <TableHead>Issue</TableHead>
                  <TableHead>Date/Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No bookings yet
                    </TableCell>
                  </TableRow>
                ) : (
                  bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{getUserName(booking.user_id)}</p>
                          <p className="text-sm text-muted-foreground">{getUserEmail(booking.user_id)}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.device_type}</p>
                          <p className="text-sm text-muted-foreground">{booking.brand_model}</p>
                        </div>
                      </TableCell>
                      <TableCell>{booking.issue_category}</TableCell>
                      <TableCell>
                        <div>
                          <p>{format(new Date(booking.preferred_date), "MMM dd, yyyy")}</p>
                          <p className="text-sm text-muted-foreground">{booking.preferred_time}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={booking.status}
                          onValueChange={(value) => handleStatusChange(booking.id, value as BookingStatus)}
                        >
                          <SelectTrigger className="w-32">
                            <Badge variant={getStatusVariant(booking.status)}>
                              {booking.status}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(booking.created_at), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedBooking(booking);
                            setDetailsOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Booking Details Modal */}
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
              <DialogDescription>
                Full details for this repair booking
              </DialogDescription>
            </DialogHeader>
            {selectedBooking && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Customer</p>
                    <p className="font-medium">{getUserName(selectedBooking.user_id)}</p>
                    <p className="text-sm text-muted-foreground">{getUserEmail(selectedBooking.user_id)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Contact Phone</p>
                    <p className="font-medium">{selectedBooking.phone || "Not provided"}</p>
                  </div>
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
                    <p className="text-sm text-muted-foreground">Service Method</p>
                    <p className="font-medium">{selectedBooking.service_method || "Not specified"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Preferred Date</p>
                    <p className="font-medium">
                      {format(new Date(selectedBooking.preferred_date), "MMMM dd, yyyy")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Preferred Time</p>
                    <p className="font-medium">{selectedBooking.preferred_time}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="font-medium">{selectedBooking.description}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Status</p>
                    <Badge variant={getStatusVariant(selectedBooking.status)} className="mt-1">
                      {selectedBooking.status}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="font-medium">
                      {format(new Date(selectedBooking.created_at), "MMM dd, yyyy 'at' HH:mm")}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminDashboard;
