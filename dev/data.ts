import { Insertable } from "kysely";
import { Person, Pet } from "./types.js";

export const person: Insertable<Person>[] = [
  {
    id: 1,
    created_at: new Date("2026-01-03T00:00:00Z"),
    first_name: "Jacqueline",
    last_name: "Test",
  },
  {
    id: 2,
    created_at: new Date("2026-01-02T00:00:00Z"),
    first_name: "Aaron",
    last_name: "Test",
  },
  {
    id: 3,
    created_at: new Date("2026-01-01T00:00:00Z"),
    first_name: "Blake",
    last_name: "Test",
  },
  {
    id: 4,
    created_at: new Date("2026-02-01T00:00:00Z"),
    first_name: "Child",
    last_name: "Test",
    mother_id: 1,
  },
];
export const pet: Insertable<Pet>[] = [
  {
    id: 1,
    created_at: new Date("2026-01-01T00:00:00Z"),
    name: "Rover",
    owner_id: 1,
    species: "dog",
  },
];
