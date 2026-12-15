export type ClinicKind = "fixed" | "field";

export type FieldStop = {
  id: string;
  date: string;
  area: string;
  place: string;
};

export type SpecialtyListItem = {
  id: string;
  kind: ClinicKind;
  label: string;
  blurb: string;
  area: string;
  serviceCount: number;
};

export type Service = {
  id: string;
  name: string;
  detail: string;
  minutes: number;
  price: string;
};

export type Specialty = {
  id: string;
  kind: ClinicKind;
  label: string;
  blurb: string;
  clinic: { name: string; doctor: string; area: string };
  closedWeekday: number;
  slots: string[];
  stops: FieldStop[];
  services: Service[];
};

export type Appointment = {
  time: string;
  name: string;
  serviceId: string;
  serviceName: string;
  status: "confirmed" | "waiting" | "new";
};

export type DayView = {
  date: string;
  closed: boolean;
  slots: { time: string; taken: boolean }[];
  appointments: Appointment[];
};

export type BookingResult = {
  booking: {
    id: string;
    dateKey: string;
    time: string;
    serviceId: string;
    name: string;
    phone: string;
    status: "new";
  };
  reminder: string;
};

export type Screen =
  | "loading"
  | "offline"
  | "specialties"
  | "stops"
  | "services"
  | "time"
  | "details"
  | "done"
  | "staff";
