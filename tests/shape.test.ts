import { after, afterEach, before, describe, it } from "node:test";
import { expectTypeOf } from "expect-type";
import { BuilderFor } from "kyshape";
import { createTestDb } from "../dev/db.js";
import { Database, Person, Pet } from "../dev/types.js";
import { findPerson, withMother, withPets } from "../dev/person-repository.js";
import { findPet, withOwner } from "../dev/pet-repository.js";

describe("shape", () => {
  let testDb: Awaited<ReturnType<typeof createTestDb>>;

  before(async () => {
    testDb = await createTestDb();
  });
  after(async () => {
    testDb.destroy();
  });
  afterEach(() => {
    testDb.resetQueries();
  });

  it("can extend the shape", async () => {
    const person = await findPerson(1).shape(withPets());
    expectTypeOf(person).toEqualTypeOf<Person & { pets: Pet[] }>();
  });

  it("can nest shapes", async () => {
    const person = await findPerson(1).shape(
      withPets(findPet().shape(withOwner())),
    );
    expectTypeOf(person).toEqualTypeOf<
      Person & { pets: (Pet & { owner: Person })[] }
    >();
  });

  it("can shape a minimal selection", async () => {
    type Minimal = Pick<Person, "id" | "first_name">;
    const minimal = <O, T>(builder: BuilderFor<Database, "person", O, T>) =>
      builder.build((query) =>
        query.clearSelect().select(["id", "first_name"]),
      );
    const person = await findPerson(1)
      .shape(minimal)
      .shape(withMother(findPerson().shape(minimal)));
    expectTypeOf(person).toEqualTypeOf<Minimal & { mother: Minimal | null }>();
  });
});
