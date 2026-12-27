import { expect, it } from "vitest";
import app from "../worker";
import { database } from "./db";

const db = database();
async function api(path: string, token = "", input?: unknown) {
	return app.request(
		`/api/${path}`,
		{
			headers: {
				Authorization: `Bearer ${token}`,
				"Content-Type": "application/json",
			},
			method: input ? "POST" : "GET",
			body: JSON.stringify(input),
		},
		{ DB: await db },
	);
}
it("예약번호만으로 조회할 수 없고 추가 입력은 거부한다", async () => {
	expect((await api("booking", "123")).status).toBe(401);
	expect((await api("demo", "", { scenario: "closed", id: "a" })).status).toBe(
		400,
	);
});
it.each(["eligible", "closed", "excluded"])(
	"%s 합성 예약을 생성한 세션만 조회한다",
	async (scenario) => {
		const { token, booking } = (await (
			await api("demo", "", { scenario })
		).json()) as { token: string; booking: unknown };
		const res = await api("booking", token);
		expect(await res.json()).toEqual(booking);
		expect(booking).toMatchObject({ status: scenario });
		expect((await api("booking", crypto.randomUUID())).status).toBe(401);
	},
);
