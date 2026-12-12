import { type BuilderFor, kyshape, type ShapeFor } from "kyshape";
import { createHydrator } from "kyshape/helpers";
import { jsonArrayFrom, jsonObjectFrom } from "kysely/helpers/postgres";
import { db } from "./db.js";
import { Database, Person, Pet } from "./types.js";
import { findPet, hydratePet } from "./pet-repository.js";

export function findPerson(id: number): ReturnType<typeof findPersonById>;
export function findPerson(
  criteria?: object,
): ReturnType<typeof findPersonByCriteria>;
export function findPerson(criteria?: number | object) {
  if (typeof criteria === "number") {
    return findPersonById(criteria);
  } else {
    return findPersonByCriteria(criteria);
  }
}

function findPersonById(id: number) {
  const query = db.selectFrom("person").selectAll().where("id", "=", id);
  return kyshape(query).lazy().required();
}

function findPersonByCriteria(criteria?: object) {
  const query = db.selectFrom("person").selectAll();
  return kyshape(query).lazy();
}

export const hydratePerson = createHydrator({
  created_at: (d: string) => new Date(d),
});

export function withPets<PetO = Pet, PetT = PetO>(
  petShape = findPet() as ShapeFor<Database, "pet", PetO, PetT>,
) {
  return <O, T>(personBuilder: BuilderFor<Database, "person", O, T>) =>
    personBuilder
      .build((query) =>
        query.select(({ ref }) =>
          jsonArrayFrom(
            petShape.shape.query.whereRef(
              "pet.owner_id",
              "=",
              ref("person.id"),
            ),
          ).as("pets"),
        ),
      )
      .transform((data) => ({
        ...data,
        pets: data.pets.map((pet) =>
          petShape.shape.applyTransform(hydratePet(pet) as PetO),
        ),
      }));
}

export function withMother<
  MotherO extends Partial<Person> = Person,
  MotherT = MotherO,
>(
  motherShape = findPerson() as ShapeFor<Database, "person", MotherO, MotherT>,
) {
  return <O, T>(personBuilder: BuilderFor<Database, "person", O, T>) =>
    personBuilder
      .build((query) =>
        query.select(({ ref }) =>
          jsonObjectFrom(
            db
              .selectFrom(
                db
                  .selectFrom(motherShape.shape.query.as("t"))
                  .selectAll()
                  .as("m"),
              )
              .selectAll()
              .whereRef("m.id", "=", ref("person.mother_id")),
          ).as("mother"),
        ),
      )
      .transform(({ mother, ...rest }) => ({
        ...rest,
        mother:
          mother === null
            ? null
            : motherShape.shape.applyTransform(
                hydratePerson(mother!) as MotherO,
              ),
      }));
}
