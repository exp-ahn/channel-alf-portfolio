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
}
