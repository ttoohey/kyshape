import { PGlite } from "@electric-sql/pglite";
import {
  Kysely,
  PostgresAdapter,
  PostgresIntrospector,
  PostgresQueryCompiler,
  type DatabaseConnection,
  type QueryResult,
  CompiledQuery,
} from "kysely";
import type { Database } from "./types.js";
import { migrate } from "./schema.js";
import { person, pet } from "./data.js";

export let db: Kysely<Database>;

export async function createTestDb(logQueries: boolean = true) {
  const client = new PGlite();
  const executedQueries: Array<{
    sql: string;
    parameters: readonly unknown[];
  }> = [];

  const connection: DatabaseConnection = {
    async executeQuery<R>(
      compiledQuery: CompiledQuery,
    ): Promise<QueryResult<R>> {
      const res = await client.query<R>(compiledQuery.sql, [
        ...compiledQuery.parameters,
      ]);
      return {
        rows: res.rows,
        numAffectedRows:
          res.affectedRows !== undefined ? BigInt(res.affectedRows) : undefined,
      };
    },
    async *streamQuery() {
      throw new Error("Streaming is not supported in PGlite test driver");
    },
  };

  db = new Kysely<Database>({
    dialect: {
      createAdapter: () => new PostgresAdapter(),
      createDriver: () => ({
        init: async () => {},
        acquireConnection: async () => connection,
        beginTransaction: async (conn) => {
          await conn.executeQuery(CompiledQuery.raw("BEGIN"));
        },
        commitTransaction: async (conn) => {
          await conn.executeQuery(CompiledQuery.raw("COMMIT"));
        },
        rollbackTransaction: async (conn) => {
          await conn.executeQuery(CompiledQuery.raw("ROLLBACK"));
        },
        releaseConnection: async () => {},
        destroy: async () => {
          await client.close();
        },
      }),
      createIntrospector: (db) => new PostgresIntrospector(db),
      createQueryCompiler: () => new PostgresQueryCompiler(),
    },
    log(event) {
      if (logQueries && event.level === "query") {
        executedQueries.push({
          sql: event.query.sql,
          parameters: event.query.parameters,
        });
      }
    },
  });

  await migrate(db);
  await db.insertInto("person").values(person).execute();
  await db.insertInto("pet").values(pet).execute();

  executedQueries.length = 0;
  return {
    db,
    executedQueries,
    resetQueries: () => {
      executedQueries.length = 0;
    },
    destroy: () => db.destroy(),
  };
}
