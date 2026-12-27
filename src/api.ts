import type { Breakfast } from "../worker/breakfast";
export type View = ReturnType<Breakfast["view"]>;
export async function request<T>(path: string, input?: object): Promise<T> {
	const token = sessionStorage.getItem("reservation") ?? "";
	const res = await fetch(`/api/${path}`, {
		method: input ? "POST" : "GET",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify(input),
		signal: AbortSignal.timeout(6000),
	});
	if (!res.ok && res.status !== 409) throw Error();
	return res.json();
}
export async function create(scenario: string) {
	const result = await request<{ booking: View; token: string }>("demo", {
		scenario,
	});
	sessionStorage.setItem("reservation", result.token);
	return result.booking;
}
