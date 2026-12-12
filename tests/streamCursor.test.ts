import { after, afterEach, before, describe, it } from "node:test";
import { kyshape } from "kyshape";
import { createTestDb } from "../dev/db.js";
import { type Person } from "../dev/types.js";

describe("streamCursor", () => {
  let testDb: Awaited<ReturnType<typeof createTestDb>>;
  const findPerson = () => {
    const query = testDb.db
      .selectFrom("person")
      .selectAll()
      .where("id", "<", 3);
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

  it("streams persons by id", async (t) => {
    const iter: AsyncIterable<Person> = findPerson().streamCursor("id");
    const persons = await Array.fromAsync(iter);
    t.assert.partialDeepStrictEqual(persons, [{ id: 1 }, { id: 2 }]);
    t.assert.snapshot(testDb.executedQueries);
  });

  it("can stream in batch size of one", async (t) => {
    const iter: AsyncIterable<Person> = findPerson().streamCursor("id", {
      batchSize: 1,
    });
    const persons = await Array.fromAsync(iter);
    t.assert.partialDeepStrictEqual(persons, [{ id: 1 }, { id: 2 }]);
    t.assert.snapshot(testDb.executedQueries);
  });

  it("can start at a specified point", async (t) => {
    const iter: AsyncIterable<Person> = findPerson().streamCursor("id", {
      key: 1,
    });
    const persons = await Array.fromAsync(iter);
    t.assert.partialDeepStrictEqual(persons, [{ id: 2 }]);
    t.assert.snapshot(testDb.executedQueries);
  });

  it("can use a composite index", async (t) => {
    const iter: AsyncIterable<Person> = findPerson().streamCursor([
      "created_at",
      "id",
    ]);
    const persons = await Array.fromAsync(iter);
    t.assert.partialDeepStrictEqual(persons, [{ id: 2 }, { id: 1 }]);
    t.assert.snapshot(testDb.executedQueries);
  });

  it("can customize orderBy expressions", async (t) => {
    const iter: AsyncIterable<Person> = findPerson().streamCursor([
      { column: "last_name", nulls: "first", direction: "desc" },
      { column: "first_name", nulls: "last", direction: "asc" },
      { column: "person.id", nulls: "never" },
    ]);
    const persons = await Array.fromAsync(iter);
    t.assert.partialDeepStrictEqual(persons, [{ id: 2 }, { id: 1 }]);
    t.assert.snapshot(testDb.executedQueries);
  });
});
