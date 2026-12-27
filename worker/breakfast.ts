export type Booking = {
	id: string;
	included: number;
	deadline: number;
	approved: number;
	receipt: string | null;
};
export class Breakfast {
	constructor(private readonly booking: Booking) {}
	status(
		now: number,
	): "changed" | "excluded" | "closed" | "approved" | "eligible" {
		if (this.booking.receipt) return "changed";
		if (!this.booking.included) return "excluded";
		if (now >= this.booking.deadline) return "closed";
		return this.booking.approved > now ? "approved" : "eligible";
	}
	view(now: number) {
		const status = this.status(now);
		return {
			status,
			slot: status === "changed" ? "09:00" : "07:30",
			deadline: this.booking.deadline,
			receipt: this.booking.receipt,
		};
	}
	approve(now: number) {
		if (this.status(now) !== "eligible") return null;
		// 동의는 같은 예약의 09시 변경 한 건에만 5분간 유효하다.
		return {
			...this.booking,
			approved: Math.min(now + 300000, this.booking.deadline),
		};
	}
	change(now: number, receipt: string) {
		return this.status(now) === "approved"
			? { ...this.booking, receipt }
			: null;
	}
}
