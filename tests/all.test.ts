import { kyshape } from "kyshape";
import { after, afterEach, before, describe, it } from "node:test";
import { type Person } from "../dev/types.js";
import { createTestDb } from "../dev/db.js";

describe("all", () => {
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

  const findPerson = () => {
    const query = testDb.db
      .selectFrom("person")
      .selectAll()
      .where("id", "<", 4)
      .orderBy("id");
    return kyshape(query);
  };

  it("lists persons", async (t) => {
    const persons: Person[] = await findPerson().all();
    t.assert.partialDeepStrictEqual(persons, [{ id: 1 }, { id: 2 }]);
    t.assert.snapshot(testDb.executedQueries);
  });

  it("limits the result set", async (t) => {
    const persons: Person[] = await findPerson().all({ limit: 2 });
    t.assert.partialDeepStrictEqual(persons, [{ id: 1 }, { id: 2 }]);
    t.assert.snapshot(testDb.executedQueries);
  });

  it("applies an offset", async (t) => {
    const persons: Person[] = await findPerson().all({ limit: 2, offset: 1 });
    t.assert.partialDeepStrictEqual(persons, [{ id: 2 }, { id: 3 }]);
    t.assert.snapshot(testDb.executedQueries);
  });
});
