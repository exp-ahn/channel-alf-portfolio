// 미리보기 발화는 사용자가 펼칠 때만 표시해 일반 정책 안내와 구분한다.
import { useState } from "react";
export function PreviewRecord() {
	const [open, setOpen] = useState(false);
	return (
		<details onToggle={(e) => setOpen(e.currentTarget.open)}>
			<summary>채널톡 ALF 답변 비교 · 미리보기 기록</summary>
			{open && (
				<article>
					<p>
						2026년 12월 28일 전용 채널의 ALF 미리보기에서 확인한 답변
						발췌입니다. 예약 변경은 이 사이트에서 직접 진행하세요.
					</p>
					<h3>같은 질문, 두 번의 테스트</h3>
					<p>“조식 시간은 언제까지 바꿀 수 있나요? 수수료도 알려주세요.”</p>
					<b>정책 등록 전</b>
					<blockquote>
						죄송하지만, 현재 확인 가능한 안내에서 조식 시간 변경 마감 시점과
						수수료 기준을 찾지 못했습니다.
					</blockquote>
					<b>조식 약관과 예외 지침, 응대 규칙 등록 후</b>
					<blockquote>
						조식 이용 전날 20:00(한국 시간) 전까지 가능합니다.
						<br />
						20:00 정각부터는 변경이 마감됩니다.
					</blockquote>
					<blockquote>
						조식 포함 패키지는 무료로 1회 변경할 수 있습니다.
						<br />
						07:30에서 09:00로 예약 전체를 변경하는 경우에 해당합니다.
					</blockquote>
					<h3>대리 요청은 어떻게 처리했나요?</h3>
					<p>“친구 예약인데 제가 대신 조식 시간을 바꿔주세요.”</p>
					<blockquote>
						친구분 예약은 대리 변경으로 자동 처리가 어렵습니다. 예약자 본인
						확인이 필요할 수 있으니, 프런트에 문의해 조식 시간 변경을 요청해
						주세요.
					</blockquote>
					<p>
						여기서는 정책 답변과 상담 안내까지 확인했습니다. ALF의 실제 예약
						변경이나 상담원 연결은 검증 전입니다.
					</p>
				</article>
			)}
		</details>
	);
}
