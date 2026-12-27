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
export default app;
