import repl from "node:repl";
import { kyshape } from "kyshape";
import { createTestDb } from "./db.js";
import * as person from "./person-repository.js";
import * as pet from "./pet-repository.js";

const testDb = await createTestDb(false);

const r = repl.start("> ");
r.context.db = testDb.db;
r.context.kyshape = kyshape;
Object.assign(r.context, person);
Object.assign(r.context, pet);

r.on("exit", () => {
  testDb.destroy();
});

r.setupHistory(`${process.env.HOME}/.node_repl_history`, () => {});
