import { after, afterEach, before, describe, it } from "node:test";
import { kyshape } from "kyshape";
import { createTestDb } from "../dev/db.js";
import { type Person } from "../dev/types.js";

describe("stream", () => {
  let testDb: Awaited<ReturnType<typeof createTestDb>>;
  const findPerson = () => {
    const query = testDb.db
      .selectFrom("person")
      .selectAll()
      .select("id")
      .orderBy("id");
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

  it.skip("streams persons", async (t) => {
    const iter: AsyncIterable<Person> = findPerson().stream();
    const persons = await Array.fromAsync(iter);
    t.assert.partialDeepStrictEqual(persons, [{ id: 1 }, { id: 2 }]);
  });

  it.skip("executes in lazy mode", async (t) => {
    const iter = findPerson().lazy();
    const persons = await Array.fromAsync(iter);
    t.assert.partialDeepStrictEqual(persons, [{ id: 1 }, { id: 2 }]);
  });
});
