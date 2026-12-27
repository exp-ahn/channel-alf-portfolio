import { Hono } from "hono";

const app = new Hono();
app.get("/api/health", (c) =>
	c.json({ service: "morrow-breakfast", ok: true }),
);
export default app;
