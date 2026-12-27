import type { Booking } from "./breakfast";
export class Store {
	constructor(private db: D1Database) {}
	async create(row: Booking) {
		// 합성 예약은 마감 하루 뒤부터 소량씩 정리한다.
		await this.db.batch([
			this.db
				.prepare(
					"DELETE FROM bookings WHERE id IN (SELECT id FROM bookings WHERE deadline < ? LIMIT 10)",
				)
				.bind(Date.now() - 86400000),
			this.db
				.prepare("INSERT INTO bookings(id,included,deadline) VALUES(?,?,?)")
				.bind(row.id, row.included, row.deadline),
		]);
	}
	read(key: string, linked: boolean, now: number) {
		return (
			linked
				? this.db
						.prepare("SELECT * FROM bookings WHERE link=? AND expires>?")
						.bind(key, now)
				: this.db.prepare("SELECT * FROM bookings WHERE id=?").bind(key)
		).first<Booking>();
	}
	async link(id: string, key: string, expires: number) {
		await this.db
			.prepare("UPDATE bookings SET link=?,expires=? WHERE id=?")
			.bind(key, expires, id)
			.run();
	}
	async save(before: Booking, after: Booking, link: string | null) {
		// 단일 조건부 UPDATE로 동시 요청과 승인 만료를 검사한다. 변경 결과인 영수증도 같은 행에 남긴다.
		const now = Date.now();
		return this.db
			.prepare(`UPDATE bookings SET approved=?,receipt=?
 WHERE id=? AND receipt IS NULL AND approved=? AND deadline>?
 AND (? IS NULL OR approved>?) AND (? IS NULL OR (link=? AND expires>?))
 RETURNING *`)
			.bind(
				after.approved,
				after.receipt,
				before.id,
				before.approved,
				now,
				after.receipt,
				now,
				link,
				link,
				now,
			)
			.first<Booking>();
	}
}
