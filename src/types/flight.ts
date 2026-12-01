export interface AirportRecord {
  IATA: string;
  ICAO?: string;
  Airport_name: string;
  Location_served: string;
  Time?: string;
  DST?: string | null;
}

export type TripType = "one-way" | "round-trip" | "multi-city";
export type CabinClass = "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST";

export interface FlightLegInput {
  id: number;
  originLocationCode: string;
  originLabel: string;
  destinationLocationCode: string;
  destinationLabel: string;
  departureDate: string;
  travelClass?: CabinClass;
}

export interface PassengerCounts {
  adults: number;
  children: number;
  infants: number;
}

export interface FlightSearchPayload {
  flexible: boolean;
  currencyCode: string;
  passenger: {
    adults: number;
    children: number;
    infants: number;
    travelClass: CabinClass;
  };
  flightSearch: {
    id: number;
    originLocationCode: string;
    destinationLocationCode: string;
    departureDateTimeRange: string;
  }[];
  tripType?: TripType;
  returnDate?: string;
}

export interface FlightStop {
  iataCode: string;
  duration: string;
  arrivalAt: string;
  departureAt: string;
}

export interface FlightSegment {
  id: string;
  departure: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  arrival: {
    iataCode: string;
    terminal?: string;
    at: string;
  };
  carrierCode: string;
  number: string;
  aircraft?: {
    code: string;
  };
  operating?: {
    carrierCode: string;
  };
  duration: string;
  numberOfStops: number;
  stops?: FlightStop[];
  blacklistedInEU?: boolean;
}

export interface FlightItinerary {
  duration: string;
  segments: FlightSegment[];
}

export interface FareDetailsBySegment {
  segmentId: string;
  cabin: string;
  fareBasis?: string;
  class?: string;
  includedCheckedBags?: {
    weight?: number;
    weightUnit?: string;
    quantity?: number;
  };
  includedCabinBags?: {
    weight?: number;
    weightUnit?: string;
    quantity?: number;
  };
}

export interface TravelerPricing {
  travelerId: string;
  fareOption: string;
  travelerType: string;
  price: {
    currency: string;
    total: string;
    base: string;
  };
  fareDetailsBySegment: FareDetailsBySegment[];
}

export interface FlightOffer {
  type: string;
  id: string;
  source?: string;
  instantTicketingRequired?: boolean;
  nonHomogeneous?: boolean;
  oneWay?: boolean;
  isUpsellOffer?: boolean;
  lastTicketingDate?: string;
  lastTicketingDateTime?: string;
  numberOfBookableSeats?: number;
  itineraries: FlightItinerary[];
  price: {
    currency: string;
    total: string;
    base: string;
    fees?: { amount: string; type: string }[];
    grandTotal: string;
  };
  pricingOptions?: {
    fareType?: string[];
    includedCheckedBagsOnly?: boolean;
  };
  validatingAirlineCodes?: string[];
  travelerPricings?: TravelerPricing[];
}

export interface FlightDictionaries {
  locations?: Record<string, { cityCode: string; countryCode: string }>;
  aircraft?: Record<string, string>;
  currencies?: Record<string, string>;
  carriers?: Record<string, string>;
}

export interface FlightSearchResponse {
  flightRights: FlightOffer[];
  flightRightsDictionaries?: FlightDictionaries;
}

export interface PassengerFormEntry {
  id: string;
  label: string;
  travelerType: "ADULT" | "CHILD" | "INFANT";
  gender: string;
  title: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dateOfBirth: string;
  passportNumber: string;
  phoneCode: string;
  phoneNumber: string;
  email: string;
}

export interface FlightExtraOption {
  id: string;
  label: string;
  description: string;
  price: number;
}

export interface BookingSessionState {
  selectedOffer: FlightOffer;
  dictionaries?: FlightDictionaries;
  searchPayload?: FlightSearchPayload;
  passengers?: PassengerFormEntry[];
  selectedExtras?: FlightExtraOption[];
  selectedExtraIds?: string[];
  reservedId?: string;
  currency?: string;
}
