import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "../data/bookings.json");

export function readBookings() {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}

export function writeBookings(data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export function bookingsFor(specialtyId) {
  return readBookings()[specialtyId] || [];
}

export function saveSpecialtyBookings(specialtyId, bookings) {
  const all = readBookings();
  all[specialtyId] = bookings;
  writeBookings(all);
}
