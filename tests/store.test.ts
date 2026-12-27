import { expect, it } from "vitest";
import { Store } from "../worker/store";
import { database } from "./db";

const db = database();
it("동시 변경 두 건 중 한 건만 저장하고 영수증을 유지한다", async () => {
	const store = new Store(await db);
	const row = {
		id: "a",
		deadline: Date.now() + 50000,
		included: 1,
		approved: 0,
		receipt: null,
	};
	await store.create(row);
	const approved = { ...row, approved: row.deadline };
	await store.save(row, approved, null);
	const results = await Promise.all(
		["x", "y"].map((receipt) =>
			store.save(approved, { ...approved, receipt }, null),
		),
	);
	expect(results.filter(Boolean)).toHaveLength(1);
	expect((await store.read("a", false, 0))?.receipt).toBe(
		results.find(Boolean)?.receipt,
	);
	expect(await store.read("b", false, 0)).toBeNull();
});
