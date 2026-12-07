import { addCount, readCount } from "@/lib/counter-store";

// Visitor total (visits.json). Only a number is stored.
export const readVisits = () => readCount("visits");
export const addVisit = () => addCount("visits");
