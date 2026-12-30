/**
 * One-click popular trip templates for LOKHVIHAR Planner.
 * Dates are computed dynamically relative to today so templates stay valid.
 */

const addDaysIso = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const TRIP_TEMPLATES = [
  {
    id: "goa-beach",
    title: "Goa Beach Escape",
    tag: "4 Days · Friends",
    fromLocation: "Hyderabad",
    destination: "Goa",
    startOffset: 14,
    durationDays: 4,
    budget: "18000",
    travellers: "4",
    tripType: "Friends",
    travelStyle: "Relaxing",
    stayPreference: "Resort",
    transportPreference: "Train",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "araku-vizag",
    title: "Araku & Vizag Weekend",
    tag: "3 Days · Family",
    fromLocation: "Hyderabad",
    destination: "Visakhapatnam",
    startOffset: 10,
    durationDays: 3,
    budget: "12000",
    travellers: "4",
    tripType: "Family",
    travelStyle: "Nature & Wildlife",
    stayPreference: "Hotel",
    transportPreference: "Train",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "tirupati-spiritual",
    title: "Tirupati Pilgrimage",
    tag: "2 Days · Family",
    fromLocation: "Hyderabad",
    destination: "Tirupati",
    startOffset: 7,
    durationDays: 2,
    budget: "8000",
    travellers: "4",
    tripType: "Family",
    travelStyle: "Spiritual",
    stayPreference: "Hotel",
    transportPreference: "Train",
    image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "jaipur-heritage",
    title: "Jaipur Royal Trail",
    tag: "3 Days · Sightseeing",
    fromLocation: "Delhi",
    destination: "Jaipur",
    startOffset: 18,
    durationDays: 3,
    budget: "15000",
    travellers: "2",
    tripType: "Couple",
    travelStyle: "Sightseeing",
    stayPreference: "Hotel",
    transportPreference: "Car",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "manali-adventure",
    title: "Manali Mountain Trip",
    tag: "4 Days · Adventure",
    fromLocation: "Delhi",
    destination: "Manali",
    startOffset: 21,
    durationDays: 4,
    budget: "16000",
    travellers: "3",
    tripType: "Friends",
    travelStyle: "Adventure",
    stayPreference: "Hostel",
    transportPreference: "Bus",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "dubai-getaway",
    title: "Dubai City Getaway",
    tag: "5 Days · International",
    fromLocation: "Hyderabad",
    destination: "Dubai",
    startOffset: 30,
    durationDays: 5,
    budget: "85000",
    travellers: "2",
    tripType: "Couple",
    travelStyle: "Sightseeing",
    stayPreference: "Hotel",
    transportPreference: "Flight",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
  },
];

export function resolveTemplateDates(template) {
  return {
    startDate: addDaysIso(template.startOffset),
    endDate: addDaysIso(template.startOffset + Math.max(1, template.durationDays) - 1),
  };
}
