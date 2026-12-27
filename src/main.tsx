import {
	ArrowRight,
	CheckCircle2,
	Clock3,
	RefreshCw,
	Sunrise,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { create, request, type View } from "./api";
import "./style.css";

const pluginKey = import.meta.env.VITE_CHANNEL_PLUGIN_KEY;
if (pluginKey)
	import("@channel.io/channel-web-sdk-loader").then((sdk) => {
		sdk.loadScript();
		sdk.boot({ pluginKey });
	});
const labels = {
	eligible: "변경 가능",
	approved: "동의 완료",
	changed: "변경 완료",
	closed: "변경 마감",
	excluded: "조식 미포함",
};
function App() {
	const [view, set] = useState<View>();
	const [busy, loading] = useState(false);
	const [error, fail] = useState(false);
	const [review, show] = useState(false);
	const [scenario, choose] = useState("eligible");
	const [code, link] = useState("");
	const run = useCallback(async function run(work: () => Promise<View>) {
		loading(true);
		fail(false);
		show(false);
		try {
			set(await work());
		} catch {
			fail(true);
		} finally {
			loading(false);
		}
	}, []);
	function refresh() {
		return run(() => request<View>("booking"));
	}
	useEffect(() => {
		if (sessionStorage.getItem("reservation"))
			void run(() => request<View>("booking"));
	}, [run]);
	const date = view
		? new Date(view.deadline + 12 * 3600000).toLocaleDateString("ko-KR", {
				timeZone: "Asia/Seoul",
				month: "long",
				day: "numeric",
				weekday: "short",
			})
		: "";
	return (
		<>
			<header>
				<strong>
					<Sunrise size={31} /> MORROW
				</strong>
				<span>HOTEL & RESORT</span>
				<a href="#policy">이용 안내</a>
			</header>
			<main>
				<section className="hero">
					<div className="intro">
						<small>DINING &nbsp; / &nbsp; BREAKFAST</small>
						<h1>
							바다를 마주하는
							<br />
							아침 식사
						</h1>
						<p>모로우 호텔 2층 &nbsp;·&nbsp; 테라스 다이닝</p>
					</div>
					<img
						src="/morning.svg"
						alt="일출이 보이는 창가에 놓인 크루아상과 커피"
					/>
				</section>
				<section className="panel">
					<div className="line">
						<h2>나의 조식 예약</h2>
						<span className="tag">합성 데이터 데모</span>
					</div>
					<div aria-live="polite">
						{busy ? (
							<p>예약을 확인하고 있어요…</p>
						) : error ? (
							<div role="alert">
								<p>
									처리 결과를 확인할 수 없습니다. 다시 변경하기 전에 예약을
									조회해 주세요.
								</p>
								{sessionStorage.getItem("reservation") && (
									<button type="button" onClick={refresh}>
										예약 다시 조회
									</button>
								)}
							</div>
						) : view ? (
							<>
								<div className="line">
									<p>{date} · 성인 2인</p>
									<b>{labels[view.status]}</b>
								</div>
								{view.status !== "excluded" && (
									<h3>
										<Clock3 /> {view.slot} {review && " → 09:00"}
									</h3>
								)}
								{review ? (
									<>
										<p>
											두 분 모두 09:00로 변경합니다. 추가 비용은 없으며 변경
											후에는 다시 바꿀 수 없습니다.
										</p>
										<div className="buttons">
											<button
												type="button"
												className="light"
												onClick={() => show(false)}
											>
												취소
											</button>
											<button
												type="button"
												onClick={() =>
													run(() =>
														request("approve", { agree: true, slot: "09:00" }),
													)
												}
											>
												변경에 동의
											</button>
										</div>
									</>
								) : view.status === "eligible" ? (
									<button type="button" onClick={() => show(true)}>
										09:00로 변경 검토 <ArrowRight />
									</button>
								) : view.status === "approved" ? (
									<>
										<p>
											09:00 변경에 동의했습니다. 5분 이내, 마감 전에 확정해
											주세요. 상담을 통한 변경은 상담 결과를 먼저 조회하세요.
										</p>
										<button
											type="button"
											onClick={() =>
												run(() => request("change", { slot: "09:00" }))
											}
										>
											09:00 변경 확정
										</button>
									</>
								) : view.status === "changed" ? (
									<p>
										<CheckCircle2 size={18} /> 변경이 완료되었습니다. 확인 번호{" "}
										{view.receipt?.slice(0, 8)}
									</p>
								) : (
									<p>자동 변경 대상이 아닙니다. 프런트 확인이 필요합니다.</p>
								)}
								<button type="button" className="light" onClick={refresh}>
									<RefreshCw size={16} /> 예약 다시 조회
								</button>
								{pluginKey && (
									<button
										type="button"
										className="light"
										onClick={() =>
											run(async () => {
												link(
													(await request<{ code: string }>("link", {})).code,
												);
												return view;
											})
										}
									>
										상담 연결 코드 발급
									</button>
								)}
								{code && (
									<p>전용 테스트 상담에서만 사용하세요. 5분 유효 · {code}</p>
								)}
							</>
						) : (
							<p>아래에서 가상 예약을 선택해 조식 시간을 변경해 보세요.</p>
						)}
					</div>
					<div className="picker">
						<select
							aria-label="데모 예약 유형"
							value={scenario}
							onChange={(e) => choose(e.target.value)}
						>
							<option value="eligible">조식 포함 패키지</option>
							<option value="closed">변경 마감 예약</option>
							<option value="excluded">객실 전용 상품</option>
						</select>
						<button
							type="button"
							disabled={busy}
							onClick={() => {
								link("");
								void run(() => create(scenario));
							}}
						>
							{view ? "새 데모 시작" : "예약 불러오기"} <ArrowRight size={18} />
						</button>
					</div>
					<footer>
						실제 투숙 정보는 사용하지 않습니다.{" "}
						{pluginKey ? "" : "실시간 채널톡 상담은 현재 운영하지 않습니다."}
					</footer>
				</section>
				<section id="policy">
					<h2>이용 안내</h2>
					<details open>
						<summary>조식 시간은 언제까지 바꿀 수 있나요?</summary>
						<p>
							조식 포함 패키지는 이용 전날 오후 8시 전까지(한국 시간) 예약
							전체를 1회에 한해 07:30에서 09:00로 무료 변경할 수 있습니다.
						</p>
					</details>
					<details>
						<summary>일행 중 한 명만 변경할 수 있나요?</summary>
						<p>
							분리 이용, 대리 요청, 마감 이후 변경은 자동 처리하지 않습니다.
							프런트에서 예약자 확인이 필요합니다.
						</p>
					</details>
				</section>
			</main>
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
