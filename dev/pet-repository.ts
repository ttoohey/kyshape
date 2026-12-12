import { BuilderFor, kyshape, ShapeFor } from "kyshape";
import { createHydrator } from "kyshape/helpers";
import { jsonObjectFrom } from "kysely/helpers/postgres";
import { db } from "./db.js";
import { Database, Person } from "./types.js";
import { findPerson, hydratePerson } from "./person-repository.js";

export function findPet(id: number): ReturnType<typeof findPetById>;
export function findPet(
  criteria?: object,
): ReturnType<typeof findPetByCriteria>;
export function findPet(criteria?: number | object) {
  if (typeof criteria === "number") {
    return findPetById(criteria);
  } else {
    return findPetByCriteria(criteria);
  }
}

function findPetById(id: number) {
  const query = db.selectFrom("pet").selectAll().where("id", "=", id);
  return kyshape(query).lazy().required();
}

function findPetByCriteria(criteria?: object) {
  const query = db.selectFrom("pet").selectAll();
  return kyshape(query).lazy();
}

export const hydratePet = createHydrator({
  created_at: (d: string) => new Date(d),
});

export function withOwner<PersonO = Person, PersonT = PersonO>(
  personShape = findPerson() as ShapeFor<Database, "person", PersonO, PersonT>,
) {
  return <O, T>(petBuilder: BuilderFor<Database, "pet", O, T>) =>
    petBuilder
      .build((query) =>
        query.select(({ ref }) =>
          jsonObjectFrom(
            personShape.shape.query
              .clearWhere()
              .whereRef("person.id", "=", ref("pet.owner_id")),
          )
            .$notNull()
            .as("owner"),
        ),
      )
      .transform((data) => ({
        ...data,
        owner: personShape.shape.applyTransform(
          hydratePerson(data.owner!) as PersonO,
        ),
      }));
}
