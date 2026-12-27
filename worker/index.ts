import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { Service } from "./service";
import { Store } from "./store";

const app = new Hono<{ Bindings: { DB: D1Database; ALF_SECRET?: string } }>();
app.use("*", async (c, next) => {
	c.header("Cache-Control", "no-store");
	c.header("X-Request-Id", crypto.randomUUID());
	await next();
});
app.onError((_, c) => c.json({ error: "unconfirmed" }, 503));
app.get("/api/health", (c) =>
	c.json({ service: "morrow-breakfast", ok: true }),
);
app.use("/api/*", bodyLimit({ maxSize: 1024 }));
async function digest(value: string) {
	const bytes = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(value),
	);
	return Array.from(new Uint8Array(bytes), (x) =>
		x.toString(16).padStart(2, "0"),
	).join("");
}
app.post("/api/demo", async (c) => {
	const input = await c.req.json<{ scenario: string }>().catch(() => null);
	if (
		!input ||
		!["eligible", "excluded", "closed"].includes(input?.scenario) ||
		Object.keys(input).length !== 1
	)
		return c.json({ error: "invalid" }, 400);
	const token = crypto.randomUUID();
	const booking = await new Service(new Store(c.env.DB)).seed(
		await digest(token),
		input.scenario,
		Date.now(),
	);
	return c.json({ token, booking }, 201);
});
app.get("/api/booking", async (c) => {
	const token = c.req
		.header("Authorization")
		?.match(/^Bearer ([a-f0-9-]{36})$/)?.[1];
	if (!token) return c.json({ error: "unauthorized" }, 401);
	const view = await new Service(new Store(c.env.DB)).get(
		await digest(token),
		false,
	);
	return view ? c.json(view) : c.json({ error: "unauthorized" }, 401);
});
app.post("/api/:action", async (c) => {
	const action = c.req.param("action");
	const token = c.req
		.header("Authorization")
		?.match(/^Bearer ([a-f0-9-]{36})$/)?.[1];
	if (!token) return c.json({ error: "unauthorized" }, 401);
	const key = await digest(token);
	const store = new Store(c.env.DB);
	const service = new Service(store);
	if (action === "link") {
		if (!c.env.ALF_SECRET || !(await service.get(key, false)))
			return c.json({ error: "disabled" }, 403);
		const code = crypto.randomUUID();
		await store.link(key, await digest(code), Date.now() + 300000);
		return c.json({ code });
	}
	if (action !== "approve" && action !== "change")
		return c.json({ error: "invalid" }, 400);
	const data = await c.req
		.json<{ agree?: boolean; slot?: string }>()
		.catch(() => null);
	if (
		data?.slot !== "09:00" ||
		(action === "approve" && data.agree !== true) ||
		Object.keys(data).length !== (action === "approve" ? 2 : 1)
	)
		return c.json({ error: "invalid" }, 400);
	const result = await service.execute(key, false, action);
	if (!result) return c.json({ error: "unauthorized" }, 401);
	return c.json(
		result,
		result.status === (action === "approve" ? "approved" : "changed")
			? 200
			: 409,
	);
});
// 상담 도구는 사이트 승인 권한을 갖지 않는다. 비밀 설정이 없으면 연결도 거부한다.
app.post("/api/alf/:action", async (c) => {
	const secret = c.env.ALF_SECRET;
	if (!secret || c.req.header("Authorization") !== `Bearer ${secret}`)
		return c.json({ error: "disabled" }, 403);
	const action = c.req.param("action");
	const data = await c.req.json<{ code: string }>().catch(() => null);
	if (
		!data ||
		typeof data.code !== "string" ||
		!/^([a-f0-9-]{36})$/.test(data.code) ||
		Object.keys(data).length !== 1 ||
		!["lookup", "change"].includes(action)
	)
		return c.json({ error: "invalid" }, 400);
	const service = new Service(new Store(c.env.DB));
	const key = await digest(data.code);
	const result =
		action === "lookup"
			? await service.get(key, true)
			: await service.execute(key, true, "change");
	if (!result) return c.json({ error: "unauthorized" }, 401);
	return c.json(
		result,
		action === "change" && result.status !== "changed" ? 409 : 200,
	);
});
export default app;
