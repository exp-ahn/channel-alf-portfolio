import { expect, it } from "vitest";
import app from "../worker";

it("서비스 상태만 공개한다", async () => {
	expect(await (await app.request("/api/health")).json()).toEqual({
		service: "morrow-breakfast",
		ok: true,
	});
});
