import { Kysely, sql } from "kysely";

export async function migrate(db: Kysely<any>) {
  await db.schema
    .createTable("person")
    .addColumn("id", "serial", (col) => col.primaryKey())
    .addColumn("created_at", "timestamptz", (col) =>
      col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`),
    )
    .addColumn("first_name", "text")
    .addColumn("last_name", "text")
    .addColumn("mother_id", "int4", (col) => col.references("person.id"))
    .execute();

  await db.schema
    .createTable("pet")
    .addColumn("id", "serial", (col) => col.primaryKey())
    .addColumn("created_at", "timestamptz", (col) =>
      col.notNull().defaultTo(sql`CURRENT_TIMESTAMP`),
    )
    .addColumn("name", "text")
    .addColumn("owner_id", "int4", (col) =>
      col.notNull().references("person.id"),
    )
    .addColumn("species", "text", (col) => col.notNull())
    .execute();
}
