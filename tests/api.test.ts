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
		{ DB: await db, ALF_SECRET: "test" },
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
async function start() {
	const { token } = (await (
		await api("demo", "", { scenario: "eligible" })
	).json()) as { token: string };
	return token;
}
it("동의 거절 후 변경을 차단하고 승인 후에는 같은 영수증을 반환한다", async () => {
	const token = await start();
	const slot = "09:00";
	expect((await api("approve", token, { slot, agree: false })).status).toBe(
		400,
	);
	expect((await api("change", token, { slot })).status).toBe(409);
	expect((await api("approve", token, { slot, agree: true })).status).toBe(200);
	const results = await Promise.all(
		[1, 2].map(async () => (await api("change", token, { slot })).json()),
	);
	expect(results[0]).toMatchObject({
		status: "changed",
		receipt: expect.any(String),
	});
	expect(results[1]).toEqual(results[0]);
	expect(await (await api("booking", token)).json()).toEqual(results[0]);
});
it("상담 도구는 사이트 승인과 유효한 연결 코드가 모두 필요하다", async () => {
	const token = await start();
	const input = await (await api("link", token, {})).json();
	expect((await api("alf/lookup", "bad", input)).status).toBe(403);
	expect((await api("alf/lookup", "test", input)).status).toBe(200);
	expect((await api("alf/approve", "test", input)).status).toBe(400);
	expect((await api("alf/change", "test", input)).status).toBe(409);
	await api("approve", token, { agree: true, slot: "09:00" });
	expect((await api("alf/change", "test", input)).status).toBe(200);
	await api("link", token, {});
	expect((await api("alf/lookup", "test", input)).status).toBe(401);
});
it("조회 저장소 장애는 원문을 노출하지 않고 미확인으로 처리한다", async () => {
	const res = await app.request(
		"/api/booking",
		{ headers: { Authorization: `Bearer ${crypto.randomUUID()}` } },
		{
			DB: {
				prepare() {
					throw Error("private");
				},
			},
		},
	);
	expect(res.status).toBe(503);
	expect(await res.json()).toEqual({ error: "unconfirmed" });
});
