import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CalendarIcon, Wrench } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { z } from "zod";

const bookingSchema = z.object({
  deviceType: z.string().min(1, "Please select a device type"),
  brandModel: z.string().min(1, "Brand/Model is required").max(100),
  issueCategory: z.string().min(1, "Please select an issue category"),
  description: z.string().min(10, "Please provide at least 10 characters").max(1000),
  preferredDate: z.date({ required_error: "Please select a date" }),
  preferredTime: z.string().min(1, "Please select a time"),
  phone: z.string().max(20).optional(),
  serviceMethod: z.string().optional(),
});

const deviceTypes = ["Phone", "Laptop", "Tablet", "Console", "Desktop", "Other"];
const issueCategories = ["Screen", "Battery", "Charging", "Water damage", "Software", "Other"];
const timeSlots = ["Morning (9AM-12PM)", "Afternoon (12PM-5PM)", "Evening (5PM-8PM)"];
const serviceMethods = ["Drop-off", "Pickup"];

const BookRepair = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    deviceType: "",
    brandModel: "",
    issueCategory: "",
    description: "",
    preferredDate: undefined as Date | undefined,
    preferredTime: "",
    phone: "",
    serviceMethod: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleDateChange = (date: Date | undefined) => {
    setFormData((prev) => ({ ...prev, preferredDate: date }));
    if (errors.preferredDate) {
      setErrors((prev) => ({ ...prev, preferredDate: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = bookingSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to book a repair.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("repair_bookings").insert({
      user_id: user.id,
      device_type: formData.deviceType,
      brand_model: formData.brandModel,
      issue_category: formData.issueCategory,
      description: formData.description,
      preferred_date: format(formData.preferredDate!, "yyyy-MM-dd"),
      preferred_time: formData.preferredTime,
      phone: formData.phone || null,
      service_method: formData.serviceMethod || null,
    });

    setLoading(false);

    if (error) {
      toast({
        title: "Booking failed",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Repair booked!",
      description: "Your repair request has been submitted successfully.",
    });
    navigate("/repairs");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl accent-gradient shadow-accent mb-4">
            <Wrench className="h-6 w-6 text-accent-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold">Book a Repair</h1>
          <p className="text-muted-foreground mt-2">
            Fill in the details below to submit your repair request
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 animate-fade-in-up card-gradient rounded-2xl p-8 shadow-md"
        >
          {/* Device Type */}
          <div className="space-y-2">
            <Label htmlFor="deviceType">Device Type *</Label>
            <Select
              value={formData.deviceType}
              onValueChange={(value) => handleSelectChange("deviceType", value)}
            >
              <SelectTrigger className={errors.deviceType ? "border-destructive" : ""}>
                <SelectValue placeholder="Select device type" />
              </SelectTrigger>
              <SelectContent>
                {deviceTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.deviceType && (
              <p className="text-sm text-destructive">{errors.deviceType}</p>
            )}
          </div>

          {/* Brand/Model */}
          <div className="space-y-2">
            <Label htmlFor="brandModel">Brand/Model *</Label>
            <Input
              id="brandModel"
              name="brandModel"
              placeholder="e.g., iPhone 14 Pro, Dell XPS 15"
              value={formData.brandModel}
              onChange={handleInputChange}
              className={errors.brandModel ? "border-destructive" : ""}
            />
            {errors.brandModel && (
              <p className="text-sm text-destructive">{errors.brandModel}</p>
            )}
          </div>

          {/* Issue Category */}
          <div className="space-y-2">
            <Label htmlFor="issueCategory">Issue Category *</Label>
            <Select
              value={formData.issueCategory}
              onValueChange={(value) => handleSelectChange("issueCategory", value)}
            >
              <SelectTrigger className={errors.issueCategory ? "border-destructive" : ""}>
                <SelectValue placeholder="Select issue category" />
              </SelectTrigger>
              <SelectContent>
                {issueCategories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.issueCategory && (
              <p className="text-sm text-destructive">{errors.issueCategory}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe the issue in detail..."
              rows={4}
              value={formData.description}
              onChange={handleInputChange}
              className={errors.description ? "border-destructive" : ""}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description}</p>
            )}
          </div>

          {/* Date and Time Row */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Preferred Date */}
            <div className="space-y-2">
              <Label>Preferred Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.preferredDate && "text-muted-foreground",
                      errors.preferredDate && "border-destructive"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.preferredDate ? (
                      format(formData.preferredDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={formData.preferredDate}
                    onSelect={handleDateChange}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.preferredDate && (
                <p className="text-sm text-destructive">{errors.preferredDate}</p>
              )}
            </div>

            {/* Preferred Time */}
            <div className="space-y-2">
              <Label htmlFor="preferredTime">Preferred Time *</Label>
              <Select
                value={formData.preferredTime}
                onValueChange={(value) => handleSelectChange("preferredTime", value)}
              >
                <SelectTrigger className={errors.preferredTime ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot}>
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.preferredTime && (
                <p className="text-sm text-destructive">{errors.preferredTime}</p>
              )}
            </div>
          </div>

          {/* Optional Fields Row */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone">Contact Phone (optional)</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+1 234 567 8900"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>

            {/* Service Method */}
            <div className="space-y-2">
              <Label htmlFor="serviceMethod">Service Method (optional)</Label>
              <Select
                value={formData.serviceMethod}
                onValueChange={(value) => handleSelectChange("serviceMethod", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  {serviceMethods.map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="hero"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Repair Request"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default BookRepair;
