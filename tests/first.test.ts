import { after, afterEach, before, describe, it } from "node:test";
import { kyshape } from "kyshape";
import { createTestDb } from "../dev/db.js";
import { type Person } from "../dev/types.js";

describe("first", () => {
  let testDb: Awaited<ReturnType<typeof createTestDb>>;
  const findPerson = (id: number) => {
    const query = testDb.db
      .selectFrom("person")
      .selectAll()
      .where("id", "=", id);
    return kyshape(query);
  };

  before(async () => {
    testDb = await createTestDb();
  });
  after(async () => {
    testDb.destroy();
  });
  afterEach(() => {
    testDb.resetQueries();
  });

  it("returns the first person", async (t) => {
    const person: Person | undefined = await findPerson(1).first();
    t.assert.partialDeepStrictEqual(person, {
      id: 1,
      created_at: new Date("2026-01-03"),
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("returns undefined for a missing record", async (t) => {
    const person: Person | undefined = await findPerson(-1).first();
    t.assert.equal(person, undefined);
    t.assert.snapshot(testDb.executedQueries);
  });

  it("finds the first required record", async (t) => {
    const person: Person = await findPerson(1).required().first();
    t.assert.partialDeepStrictEqual(person, {
      id: 1,
      created_at: new Date("2026-01-03"),
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("throws on a missing required record", async (t) => {
    try {
      (await findPerson(-1).required().first()) satisfies Person;
      t.assert.fail("Did not throw");
    } catch {
      // pass
    }
    t.assert.snapshot(testDb.executedQueries);
  });

  it("executes in lazy mode", async (t) => {
    const person: Person | undefined = await findPerson(2).lazy();
    t.assert.partialDeepStrictEqual(person, { id: 2 });
    t.assert.snapshot(testDb.executedQueries);
  });
});
