import { expect, it } from "vitest";
import { Breakfast } from "../worker/breakfast";

const row = {
	id: "demo",
	included: 1,
	deadline: 500000,
	approved: 0,
	receipt: null,
};
it("마감 시각과 패키지 제외를 구분한다", () => {
	expect(new Breakfast(row).status(row.deadline)).toBe("closed");
	expect(new Breakfast({ ...row, included: 0 }).approve(0)).toBeNull();
	expect(new Breakfast(row).approve(499999)?.approved).toBe(row.deadline);
});
it("동의 전이나 만료 후에는 바꿀 수 없다", () => {
	const b = new Breakfast(row);
	expect(b.change(1, "a")).toBeNull();
	const approved = b.approve(0);
	if (!approved) throw Error();
	expect(new Breakfast(approved).change(300000, "a")).toBeNull();
});
it("한 번 변경된 예약은 다시 승인할 수 없다", () => {
	const next = new Breakfast({ ...row, approved: 50 }).change(1, "a");
	if (!next) throw Error();
	const b = new Breakfast(next);
	expect(b.view(2).slot).toBe("09:00");
	expect(b.approve(2)).toBeNull();
	expect(b.change(2, "b")).toBeNull();
});
