// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "../src/App";

afterEach(() => {
	cleanup();
	sessionStorage.clear();
	vi.unstubAllGlobals();
});
const booking = { slot: "07:30", status: "eligible", deadline: Date.now() };
it("키보드로 예약을 열고 취소하면 쓰지 않는다. 동의 후 확정하면 영수증을 표시한다", async () => {
	const user = userEvent.setup();
	const http = vi
		.fn()
		.mockResolvedValueOnce(Response.json({ token: "sample", booking }))
		.mockResolvedValueOnce(Response.json({ ...booking, status: "approved" }))
		.mockResolvedValueOnce(
			Response.json({
				...booking,
				status: "changed",
				slot: "09:00",
				receipt: "example1",
			}),
		);
	vi.stubGlobal("fetch", http);
	render(<App />);
	expect(screen.getByText(/가상 예약/)).toBeTruthy();
	const open = screen.getByRole("button", { name: /예약 불러오기/ });
	open.focus();
	await user.keyboard("{Enter}");
	await user.click(await screen.findByText(/변경 검토/));
	await user.click(screen.getByText("취소"));
	expect(http).toHaveBeenCalledTimes(1);
	await user.click(screen.getByText(/변경 검토/));
	await user.click(screen.getByText("변경에 동의"));
	await user.click(await screen.findByText("09:00 변경 확정"));
	expect(await screen.findByText(/example1/)).toBeTruthy();
	expect(http.mock.calls.map((x) => x[0])).toEqual([
		"/api/demo",
		"/api/approve",
		"/api/change",
	]);
});
it("응답 대기 중 중복 클릭을 막고 지연 실패 시 재확인을 안내한다", async () => {
	let reject!: (reason: Error) => void;
	const promise = new Promise<Response>((_, fail) => {
		reject = fail;
	});
	vi.stubGlobal("fetch", () => promise);
	render(<App />);
	const button = screen.getByRole("button", { name: /예약 불러오기/ });
	await userEvent.click(button);
	expect(button.hasAttribute("disabled")).toBe(true);
	expect(screen.getByText(/확인하고 있어요/)).toBeTruthy();
	reject(Error());
	expect((await screen.findByRole("alert")).textContent).toContain(
		"확인할 수 없습니다",
	);
});
it("미리보기 기록은 이용자가 펼친 경우에만 표시한다", async () => {
	render(<App />);
	expect(screen.queryByText(/같은 질문/)).toBeNull();
	await userEvent.click(screen.getByText(/미리보기 기록/));
	expect(await screen.findByText(/같은 질문/)).toBeTruthy();
	expect(screen.getByText(/상담원 연결은 검증 전/)).toBeTruthy();
});
