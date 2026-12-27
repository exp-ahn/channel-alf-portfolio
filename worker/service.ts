import { Breakfast } from "./breakfast";
import type { Store } from "./store";
export class Service {
	constructor(
		private store: Pick<Store, "create" | "read" | "save" | "link">,
	) {}
	async seed(id: string, scenario: string, now: number) {
		// 한국 시간 기준 다음 날 조식, 전날 20시 마감. 늦은 밤에는 다다음 날로 배정한다.
		const day = 86400000;
		const deadline =
			Math.floor((now - 11 * 3600000) / day) * day +
			11 * 3600000 +
			(scenario === "closed" ? 0 : day);
		const row = {
			id,
			deadline,
			included: Number(scenario !== "excluded"),
			approved: 0,
			receipt: null,
		};
		await this.store.create(row);
		return new Breakfast(row).view(now);
	}
	async get(key: string, linked: boolean) {
		const now = Date.now();
		const row = await this.store.read(key, linked, now);
		return row ? new Breakfast(row).view(now) : null;
	}
	async execute(key: string, linked: boolean, action: "approve" | "change") {
		const row = await this.store.read(key, linked, Date.now());
		if (!row) return null;
		const booking = new Breakfast(row);
		const now = Date.now();
		if (linked && action === "approve") return null;
		const next =
			action === "approve"
				? booking.approve(now)
				: booking.change(now, crypto.randomUUID());
		// 한 예약에서 가능한 변경이 하나이므로 재시도에도 최초 영수증을 반환한다.
		if (next) {
			const saved = await this.store.save(row, next, linked ? key : null);
			if (saved) return new Breakfast(saved).view(now);
		}
		return this.get(key, linked);
	}
}
