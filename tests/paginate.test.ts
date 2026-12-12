import {
  after,
  afterEach,
  before,
  describe,
  it,
  type TestContext,
} from "node:test";
import { kyshape } from "kyshape";
import { createTestDb } from "../dev/db.js";
import { type Person } from "../dev/types.js";

describe("paginate", () => {
  let testDb: Awaited<ReturnType<typeof createTestDb>>;
  const findPerson = () => {
    const query = testDb.db
      .selectFrom("person")
      .selectAll()
      .where("id", "<", 4)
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

  it("fetches page 1", async (t: TestContext) => {
    const persons = await findPerson().paginate({
      page: 1,
      limit: 2,
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 1 }, { id: 2 }]);
    t.assert.deepStrictEqual(meta, {
      page: 1,
      limit: 2,
      hasNextPage: true,
      hasPreviousPage: false,
      totalCount: 3,
      totalPages: 2,
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("fetches page 2", async (t: TestContext) => {
    const persons = await findPerson().paginate({
      page: 2,
      limit: 2,
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 3 }]);
    t.assert.deepStrictEqual(meta, {
      page: 2,
      limit: 2,
      hasNextPage: false,
      hasPreviousPage: true,
      totalCount: 3,
      totalPages: 2,
    });
    t.assert.snapshot(testDb.executedQueries);
  });
});
