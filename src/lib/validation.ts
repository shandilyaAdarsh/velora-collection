import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name.").max(120),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  phone: z.string().max(40).optional(),
  country: z.string().max(80).optional(),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().max(40).optional(),
  country: z.string().max(80).optional(),
  preferredCurrency: z.enum(["USD", "EUR", "GBP", "CHF", "JPY"]),
  newsletterOptIn: z.boolean(),
  contactPreference: z.enum(["email", "phone", "concierge"]),
  dietaryNotes: z.string().max(500).optional(),
});

export const availabilityQuerySchema = z.object({
  roomTypeId: z.string().min(1),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-in date"),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid check-out date"),
  guests: z.coerce.number().int().min(1).max(12),
  ratePlanId: z.string().optional(),
});

export const bookingCreateSchema = z
  .object({
    destinationId: z.string().min(1, "Select a destination."),
    propertyId: z.string().min(1, "Select a property."),
    roomTypeId: z.string().min(1, "Select a sanctuary or suite."),
    ratePlanId: z.string().optional(),
    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid check-in date."),
    checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid check-out date."),
    guests: z.coerce.number().int().min(1, "At least 1 guest required.").max(12),
    primaryGuestName: z.string().min(2, "Please provide the primary guest's full name.").max(120),
    primaryGuestEmail: z.string().email("Please provide a valid email address."),
    primaryGuestPhone: z.string().max(40).optional(),
    specialRequests: z.string().max(1000).optional(),
  })
  .refine((data) => data.checkOut > data.checkIn, {
    message: "Check-out must be after check-in.",
    path: ["checkOut"],
  });

export const bookingRequestSchema = z.object({
  requestType: z.enum(["cancellation", "modification", "arrival", "dining", "spa", "transfer"]),
  message: z.string().min(5, "Please add a short message.").max(1000),
});

export const enquirySchema = z.object({
  name: z.string().min(2, "Please enter your name.").max(120),
  email: z.string().email("Please enter a valid email address."),
  phone: z.string().max(40).optional(),
  destinationSlug: z.string().max(80).optional(),
  enquiryType: z.enum(["general", "private_buyout", "wedding", "press", "wellness", "bespoke"]),
  preferredDates: z.string().max(120).optional(),
  guests: z.coerce.number().int().min(1).max(200).optional(),
  message: z.string().min(10, "Please share a few details about your enquiry.").max(2000),
});
