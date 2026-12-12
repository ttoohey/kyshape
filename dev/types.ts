import { type Generated, type Selectable } from "kysely";

export interface PersonTable {
  id: Generated<number>;
  created_at: Generated<Date>;
  first_name: string | null;
  last_name: string | null;
  mother_id: Generated<number | null>;
}
export type Person = Selectable<PersonTable>;

export interface PetTable {
  id: Generated<number>;
  created_at: Generated<Date>;
  name: string | null;
  owner_id: number;
  species: "dog" | "cat";
}

export type Pet = Selectable<PetTable>;

export interface Database {
  person: PersonTable;
  pet: PetTable;
}
