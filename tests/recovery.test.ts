import { expect, it, vi } from "vitest";
import type { Booking } from "../worker/breakfast";
import { Service } from "../worker/service";

it("저장 직후 응답이 끊겨도 조회로 복구하고 재시도는 추가 저장하지 않는다", async () => {
	const deadline = Date.now() + 50000;
	let row: Booking = {
		id: "a",
		included: 1,
		deadline,
		approved: deadline,
		receipt: null,
	};
	const save = vi.fn(async (_before: Booking, next: Booking) => {
		row = next;
		throw new Error("timeout");
	});
	const service = new Service({
		read: async () => row,
		save,
		link: vi.fn(),
		create: vi.fn(),
	});
	await expect(service.execute("a", false, "change")).rejects.toThrow(
		"timeout",
	);
	const recovered = await service.get("a", false);
	expect(recovered?.receipt).toBeTruthy();
	expect(await service.execute("a", false, "change")).toEqual(recovered);
	expect(save).toHaveBeenCalledTimes(1);
});
