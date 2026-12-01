import type { FlightExtraOption } from "@/types/flight";

export const MANZO_CONTACT = {
  brandName: "Manzo",
  legalName: "Manzo Travels & Tours Limited",
  tradingAs: "Manzo Travels & Tours",
  domain: "https://www.flymanzo.com",
  phoneDisplay: "+234 808 328 5012",
  phoneHref: "tel:+2348083285012",
  whatsappHref: "https://wa.me/2348083285012",
  email: "manzotravels@gmail.com",
  emailHref: "mailto:manzotravels@gmail.com",
  address: "Adamawa Plaza, Plot 1099 C, B, D, Abuja 900246, FCT",
  addressShort: "Adamawa Plaza, Plot 1099, FCT",
  addressNote: "Visits are by appointment.",
  affiliatePortalUrl: "https://admin.manzo.com.ng/dashboard",
  certification: "Certified by IATA",
  statusNotice:
    "Flight bookings are open! Hotel and Ride services are currently under maintenance. Coming back soon!!!",
  googleAdsId: "AW-18539073475",
};

export const MANZO_API = {
  flightOffersSearch: "https://manzo-be.onrender.com/api/v1/flights/flightOffersSearch",
  flightOffersSearchMultiCity:
    "https://manzo-be.onrender.com/api/v1/flights/flightOffersSearchMultiCity",
  flightPriceLookup: "https://manzo-be.onrender.com/api/v1/flights/flightPriceLookup",
  reserveTicket: "https://manzo-be.onrender.com/api/v1/flights/reserveTicket",
  issueTicket: "https://manzo-be.onrender.com/api/v1/flights/issueTicket",
  contact: "https://manzo-be.onrender.com/api/v1/contact",
};

export const HERO_COPY = {
  badge: "The Best Booking System",
  headline: "Let's take you round the world",
  subtitle: "Travel Without Limits. Explore amazing destinations with the best deals.",
  trustBadges: [
    { title: "500+ Airlines", subtitle: "Worldwide" },
    { title: "Secure Booking", subtitle: "100% Protected" },
    { title: "Certified by IATA", subtitle: "Accredited Agency" },
  ],
  socialProof: {
    rating: "5.0 Stars",
    reviews: "69k reviews",
  },
};

export const WHY_CHOOSE_MANZO = [
  {
    id: "destinations",
    title: "4500+ Destination",
    description: "Our expert team handpicked all destinations in this site",
    image: "/media/img1.jpg",
    highlight: true,
  },
  {
    id: "support",
    title: "Great 24/7 Support",
    description: "We are here to help, before, during, and even after your trip.",
    image: "/media/img2.jpg",
    highlight: false,
  },
  {
    id: "fast-booking",
    title: "Fast Booking",
    description: "Secure payment",
    image: "/media/img3.jpg",
    highlight: false,
  },
  {
    id: "best-price",
    title: "Best Price",
    description: "Price match within 48 hours of order confirmation",
    image: "/media/img4.jpg",
    highlight: false,
  },
];

export const ABOUT_PILLARS = [
  {
    title: "People first",
    description: "Real people, ready to help before, during and after your trip.",
  },
  {
    title: "Clear choices",
    description: "Honest options, explained simply, with the full picture on cost.",
  },
  {
    title: "One team, end to end",
    description: "Flights, stays, rides and support, all from the same place.",
  },
];

export const MANZO_SERVICES = [
  {
    id: "flights",
    title: "Flights",
    description:
      "Local and international flights, from a quick domestic hop to a multi-city adventure.",
    href: "/flights",
    status: "Live",
    cta: "Search Flights",
    image: "/media/img3.jpg",
  },
  {
    id: "hotels",
    title: "Hotels",
    description:
      "Business stays, family rooms and getaways chosen to fit the way you actually travel.",
    href: "/hotels",
    status: "Maintenance",
    cta: "Hotel Support",
    image: "/media/img1.jpg",
  },
  {
    id: "rides",
    title: "Rides",
    description:
      "Airport pickups and city transfers arranged around your flight, your team and your schedule.",
    href: "/rides",
    status: "Maintenance",
    cta: "Ride Support",
    image: "/media/img4.jpg",
  },
  {
    id: "visa",
    title: "Visa & documents",
    description:
      "Clear guidance on the documents and requirements you need before you fly.",
    href: "/visa",
    status: "Concierge",
    cta: "Visa Guidance",
    image: "/media/img2.jpg",
  },
  {
    id: "tours",
    title: "Tours & experiences",
    description:
      "Curated things to do, from short escapes to full itineraries built around your interests.",
    href: "/tours",
    status: "Concierge",
    cta: "Explore Tours",
    image: "/media/img1.jpg",
  },
  {
    id: "group-travel",
    title: "Group travel",
    description:
      "Charters, team bookings and hotel blocks handled end to end by one dedicated team.",
    href: "/tours#group-charter",
    status: "Live",
    cta: "Plan Group Trip",
    image: "/media/img3.jpg",
  },
];

export const GROUP_CHARTER_LIST = [
  "Private charters for groups, delegations and special missions",
  "Flights and hotel blocks for teams, events and large families",
  "Ground transport, tours and itineraries coordinated together",
  "One dedicated contact from the first call to the final boarding",
  "No request too big. No detail too small.",
];

export const FARE_NEGOTIATION_STEPS = [
  {
    step: "01",
    title: "Tell us your plan",
    description:
      "Share your route, dates, number of travellers and the budget you have in mind.",
  },
  {
    step: "02",
    title: "We search wider",
    description:
      "We compare flexible dates, alternate routes, group rates and fare options.",
  },
  {
    step: "03",
    title: "You choose clearly",
    description:
      "You get straightforward numbers and honest advice, with no pressure.",
  },
];

export const POPULAR_ROUTES = [
  {
    fromCode: "LOS",
    fromCity: "Lagos",
    toCode: "ABV",
    toCity: "Abuja",
    category: "Domestic",
    image: "/media/img3.jpg",
    description: "Daily domestic connections between Lagos and Abuja.",
  },
  {
    fromCode: "ABV",
    fromCity: "Abuja",
    toCode: "LOS",
    toCity: "Lagos",
    category: "Domestic",
    image: "/media/img4.jpg",
    description: "Frequent business and leisure departures from Nnamdi Azikiwe Intl.",
  },
  {
    fromCode: "LOS",
    fromCity: "Lagos",
    toCode: "LHR",
    toCity: "London",
    category: "International",
    image: "/media/img1.jpg",
    description: "Direct and connecting international routes to London Heathrow.",
  },
  {
    fromCode: "ABV",
    fromCity: "Abuja",
    toCode: "DXB",
    toCity: "Dubai",
    category: "International",
    image: "/media/img2.jpg",
    description: "Flexible international fares from Abuja to Dubai.",
  },
  {
    fromCode: "LOS",
    fromCity: "Lagos",
    toCode: "PHC",
    toCity: "Port Harcourt",
    category: "Domestic",
    image: "/media/img4.jpg",
    description: "Quick domestic flights to Port Harcourt.",
  },
  {
    fromCode: "LOS",
    fromCity: "Lagos",
    toCode: "KAN",
    toCity: "Kano",
    category: "Domestic",
    image: "/media/img3.jpg",
    description: "Reliable scheduled flights to Mallam Aminu Kano Intl.",
  },
];

export const CONTACT_TOPICS = [
  "Flight booking",
  "Existing booking",
  "Refund or date change",
  "Visa and travel documents",
  "Corporate travel",
  "Partnership",
  "Something else",
];

export const CONTACT_FAQS = [
  {
    question: "How quickly will I get a reply?",
    answer:
      "Our team typically responds within 24 hours. If your request is urgent, WhatsApp is the fastest way to reach us.",
  },
  {
    question: "Can I change or cancel a flight booking?",
    answer:
      "Yes, subject to the airline's fare rules. Send us your booking reference and the change you need, and we will walk you through the available options and any fees.",
  },
  {
    question: "Do you help with visas and travel documents?",
    answer:
      "We can guide you on the documents required for your destination and connect you with trusted visa partners. Share your destination and travel dates and we will point you in the right direction.",
  },
  {
    question: "I need help with a refund. What should I do?",
    answer:
      "Send us a message with your booking reference, passenger name and the reason for the refund. Our team will review the fare conditions and keep you updated on the process.",
  },
];

/**
 * Manzo service charge per passenger, by the currency the booking is paid in.
 *
 * Only enter amounts the business has approved. A currency that isn't listed can't be paid online:
 * visitors searching in it are offered "Book with our team" (WhatsApp) instead, so a wrong figure can
 * never be billed. `business` applies to Business-class cabins; every other cabin uses `standard`.
 */
export const SERVICE_CHARGE_PER_PASSENGER: Record<string, { standard: number; business: number }> = {
  NGN: { standard: 100_000, business: 500_000 },
  // Add once approved, e.g.:
  // USD: { standard: 0, business: 0 },
  // GBP: { standard: 0, business: 0 },
  // EUR: { standard: 0, business: 0 },
};

export const FLIGHT_EXTRAS: FlightExtraOption[] = [
  {
    id: "travel-insurance",
    label: "Add travel insurance",
    description: "Protect your trip from unforeseen cancellations and delays.",
    price: 0,
  },
  {
    id: "priority-boarding",
    label: "Priority boarding",
    description: "Be among the first passengers to board the aircraft.",
    price: 0,
  },
  {
    id: "extra-baggage",
    label: "Extra 20kg checked baggage",
    description: "Purchase additional baggage allowance in advance.",
    price: 0,
  },
  {
    id: "sms-updates",
    label: "SMS flight status updates",
    description: "Receive important flight alerts on your mobile device.",
    price: 0,
  },
];

export const TERMS_SECTIONS = [
  {
    heading: "1. Booking and Payment",
    clauses: [
      "All bookings are subject to seat availability and airline confirmation.",
      "Full payment must be made before ticket issuance unless otherwise agreed in writing.",
      "Fares, taxes, and charges are not guaranteed until payment is received and the ticket issued.",
      "Prices may change due to airline fare updates, exchange rates, or system errors.",
      "Payments can be made via debit/credit card, bank transfer, or through our secure online payment gateway.",
      "Proof of payment must be provided before ticket issuance.",
      "The Agency reserves the right to cancel any unpaid reservation once the airline’s hold period expires.",
    ],
  },
  {
    heading: "2. Passenger Information",
    clauses: [
      "Passenger names must exactly match the passport or official ID.",
      "The customer is responsible for providing accurate and complete details.",
      "The Agency is not liable for losses or denied boarding due to errors in submitted information.",
      "Changes after issuance may attract reissuance fees or fare differences.",
    ],
  },
  {
    heading: "3. Cancellations, Refunds, and Rebookings",
    clauses: [
      "Refunds and cancellations are subject to the airline’s fare rules.",
      "Some tickets are non-refundable or non-changeable once issued.",
      "Refunds will be processed within two (2) weeks after airline approval.",
      "Refunds are subject to airline penalties and administrative fees.",
      "The Agency will assist with rebooking if a flight is cancelled by the airline.",
      "All refunds are returned to the original form of payment.",
    ],
  },
  {
    heading: "4. Baggage and Check-in",
    clauses: [
      "Baggage allowance and rules are determined by the airline.",
      "Passengers should confirm weight limits and fees before departure.",
      "Check-in opens 3 hours before international and 2 hours before domestic flights.",
      "The Agency is not responsible for missed flights due to late arrival.",
    ],
  },
  {
    heading: "5. Visa, Travel Documents, and Entry Requirements",
    clauses: [
      "Travelers must ensure possession of valid passports, visas, and permits.",
      "Passports must be valid for at least six (6) months beyond the return date.",
      "The Agency may provide visa assistance, but approval is solely at embassy discretion.",
      "Visa fees are non-refundable even if denied.",
      "The Agency is not responsible for travel delays or losses from incorrect documents.",
    ],
  },
  {
    heading: "6. Health, Safety, and Vaccinations",
    clauses: [
      "Passengers must meet all vaccination and health entry requirements.",
      "The Agency advises passengers to verify medical guidelines for their destination.",
      "The Agency is not responsible for denied boarding due to failure to meet health conditions.",
    ],
  },
  {
    heading: "7. Travel Insurance",
    clauses: [
      "The Agency strongly recommends comprehensive travel insurance covering medical emergencies, cancellations, and lost baggage.",
      "The Agency will not be liable for losses not covered by insurance.",
    ],
  },
  {
    heading: "8. Schedule Changes and Flight Disruptions",
    clauses: [
      "Airlines may change flight schedules or cancel flights due to operational or weather reasons.",
      "The Agency will assist in rebooking according to airline policy but bears no responsibility for additional expenses (accommodation, meals, etc.).",
    ],
  },
  {
    heading: "9. No-Show Policy",
    clauses: [
      "A “no-show” means failing to board a confirmed flight without prior notice.",
      "No-show tickets are non-refundable and non-changeable.",
      "Rebooking after a no-show is subject to airline approval and fare differences.",
    ],
  },
  {
    heading: "10. Liability Limitation",
    clauses: [
      "The Agency acts as an intermediary between customers and airlines.",
      "The Agency will not be liable for accidents, losses, delays, or damages caused by airlines or third-party services.",
      "Our liability is limited to the value of the service purchased.",
    ],
  },
  {
    heading: "11. Force Majeure",
    clauses: [
      "The Agency shall not be held responsible for failure to perform due to events beyond its control including war, natural disasters, strikes, pandemics, or government restrictions.",
    ],
  },
  {
    heading: "12. Customer Conduct",
    clauses: [
      "Customers must behave responsibly and comply with airline and immigration laws.",
      "The Agency reserves the right to refuse service to anyone engaging in fraudulent or abusive behavior.",
    ],
  },
  {
    heading: "13. Privacy and Data Protection",
    clauses: [
      "Personal information is collected solely for travel and booking purposes.",
      "Data is handled securely and shared only as required by law or travel partners.",
    ],
  },
  {
    heading: "14. Communication and Notifications",
    clauses: [
      "All official communication (tickets, updates, and notices) will be sent via email, SMS, or WhatsApp.",
      "Customers must ensure their contact information remains accurate and active.",
    ],
  },
  {
    heading: "15. Complaints and Dispute Resolution",
    clauses: [
      "Complaints should be submitted in writing within seven (7) days of the incident.",
      "Disputes shall be governed by the laws of the Federal Republic of Nigeria.",
      "Parties agree to attempt amicable resolution before pursuing legal remedies.",
    ],
  },
  {
    heading: "16. Modification of Terms",
    clauses: [
      "The Agency reserves the right to update or modify these Terms at any time.",
      "Updated terms will take effect immediately upon publication on our official website.",
    ],
  },
];

export const CURRENCIES = [
  "NGN",
  "USD",
  "GBP",
  "EUR",
  "AED",
  "CAD",
  "GHS",
  "KES",
  "ZAR",
  "AUD",
  "CHF",
  "CNY",
  "JPY",
  "INR",
  "SAR",
  "QAR",
  "EGP",
  "MAD",
  "XOF",
  "XAF",
  "TRY",
  "SGD",
  "BRL",
  "MXN",
];

export const LANGUAGES = [
  { code: "ENG", label: "English", googleCode: "en" },
  { code: "FRA", label: "Français", googleCode: "fr" },
  { code: "ESP", label: "Español", googleCode: "es" },
  { code: "GER", label: "Deutsch", googleCode: "de" },
];

export const PHONE_COUNTRY_CODES = [
  { code: "+234", label: "NG (+234)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+1", label: "US/CA (+1)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+233", label: "GH (+233)" },
  { code: "+254", label: "KE (+254)" },
  { code: "+27", label: "ZA (+27)" },
  { code: "+33", label: "FR (+33)" },
  { code: "+49", label: "DE (+49)" },
  { code: "+966", label: "SA (+966)" },
];
