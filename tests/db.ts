import { readFileSync } from "node:fs";
import { Miniflare } from "miniflare";
import { afterAll, beforeAll } from "vitest";
export function database() {
	const mf = new Miniflare({
		modules: true,
		script: "export default {}",
		d1Databases: ["DB"],
	});
	const db = mf.getD1Database("DB") as unknown as Promise<D1Database>;
	beforeAll(async () => {
		await (await db).exec(
			readFileSync("migrations/0001_breakfast.sql", "utf8")
				.replaceAll("\n", " ")
				.replaceAll("; ", ";\n")
				.trim(),
		);
	});
	afterAll(() => mf.dispose());
	return db;
}
