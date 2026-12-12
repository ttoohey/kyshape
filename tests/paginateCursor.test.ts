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

describe("paginateCursor", () => {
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

  it("fetches the first page", async (t: TestContext) => {
    const persons = await findPerson().paginateCursor({
      orderBy: "id",
      limit: 2,
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 1 }, { id: 2 }]);
    t.assert.deepStrictEqual(meta, {
      hasNextCursor: true,
      hasPreviousCursor: false,
      nextCursor: "eyJ2IjoyLCJjIjpbImlkIl19",
      nextKey: 2,
      previousCursor: null,
      previousKey: null,
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("fetches the next page", async (t: TestContext) => {
    const persons = await findPerson().paginateCursor({
      orderBy: "id",
      limit: 2,
      cursor: { next: "eyJ2IjoyLCJjIjpbImlkIl19" },
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 3 }]);
    t.assert.deepStrictEqual(meta, {
      hasNextCursor: false,
      hasPreviousCursor: true,
      nextCursor: null,
      nextKey: null,
      previousCursor: "eyJ2IjozLCJjIjpbImlkIl19",
      previousKey: 3,
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("fetches the previous page", async (t: TestContext) => {
    const persons = await findPerson().paginateCursor({
      orderBy: "id",
      limit: 2,
      cursor: { previous: "eyJ2IjozLCJjIjpbImlkIl19" },
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 1 }, { id: 2 }]);
    t.assert.deepStrictEqual(meta, {
      hasNextCursor: true,
      hasPreviousCursor: false,
      nextCursor: "eyJ2IjoyLCJjIjpbImlkIl19",
      nextKey: 2,
      previousCursor: null,
      previousKey: null,
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("accepts a composite key", async (t: TestContext) => {
    const persons = await findPerson().paginateCursor({
      orderBy: ["created_at", "id"],
      limit: 2,
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 3 }, { id: 2 }]);
    t.assert.deepStrictEqual(meta, {
      hasNextCursor: true,
      hasPreviousCursor: false,
      nextCursor:
        "eyJ2IjpbIjIwMjYtMDEtMDJUMDA6MDA6MDAuMDAwWiIsMl0sImMiOlsiY3JlYXRlZF9hdCIsImlkIl19",
      nextKey: [new Date("2026-01-02"), 2],
      previousCursor: null,
      previousKey: null,
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("can sort descending", async (t: TestContext) => {
    const persons = await findPerson().paginateCursor({
      orderBy: { column: "id", direction: "desc" },
      limit: 2,
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 3 }, { id: 2 }]);
    t.assert.deepStrictEqual(meta, {
      hasNextCursor: true,
      hasPreviousCursor: false,
      nextCursor: "eyJ2IjoyLCJjIjpbImlkIl19",
      nextKey: 2,
      previousCursor: null,
      previousKey: null,
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("can put nulls first or last", async (t: TestContext) => {
    const persons = await findPerson().paginateCursor({
      orderBy: [
        { column: "last_name", nulls: "first" },
        { column: "first_name", nulls: "first" },
        { column: "id", direction: "desc" },
      ],
      limit: 2,
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 2 }, { id: 3 }]);
    t.assert.deepStrictEqual(meta, {
      hasNextCursor: true,
      hasPreviousCursor: false,
      nextCursor:
        "eyJ2IjpbIlRlc3QiLCJCbGFrZSIsM10sImMiOlsibGFzdF9uYW1lIiwiZmlyc3RfbmFtZSIsImlkIl19",
      nextKey: ["Test", "Blake", 3],
      previousCursor: null,
      previousKey: null,
    });
    t.assert.snapshot(testDb.executedQueries);
  });

  it("can fetch totals", async (t: TestContext) => {
    const persons = await findPerson().paginateCursor({
      orderBy: "id",
      limit: 2,
      withTotalCount: true,
    });
    const items: Person[] = persons.items;
    const meta = persons.meta;
    t.assert.partialDeepStrictEqual(items, [{ id: 1 }, { id: 2 }]);
    t.assert.deepStrictEqual(meta, {
      hasNextCursor: true,
      hasPreviousCursor: false,
      nextCursor: "eyJ2IjoyLCJjIjpbImlkIl19",
      nextKey: 2,
      previousCursor: null,
      previousKey: null,
      totalCount: 3,
      totalPages: 2,
    });
    t.assert.snapshot(testDb.executedQueries);
  });
});
