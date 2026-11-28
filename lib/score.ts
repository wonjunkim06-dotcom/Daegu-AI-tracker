import type { Zone } from "./zones";

// 도시정비법 제20조 해제 기한 (조합 시행 기준)
// - 정비구역 지정 → 추진위 승인 신청: 2년
// - 추진위 승인 → 조합설립인가 신청: 2년
// - 조합설립인가 → 사업시행계획인가 신청: 3년
// 단계 시작일을 알면 그 단계 기한으로, 모르면 정비구역 지정일부터 누적 기한으로 계산한다.
const STAGE_RULE: Record<number, { key: string; years: number; label: string; cumulative: number; next: string }> = {
  2: { key: "정비구역지정", years: 2, label: "정비구역 지정", cumulative: 2, next: "추진위 승인 신청" },
  3: { key: "추진위", years: 2, label: "추진위원회 승인", cumulative: 4, next: "조합설립인가 신청" },
  4: { key: "조합설립", years: 3, label: "조합설립인가", cumulative: 7, next: "사업시행계획인가 신청" },
};

export type Level = "정체" | "주의" | "정상" | "후반 단계" | "준공" | "해제" | "상태 미확인";

export type Stagnation = {
  score: number | null;
  level: Level;
  reasons: string[];
};

const DAY = 86400000;
const yearsSince = (d: string) => (Date.now() - new Date(d).getTime()) / (365.25 * DAY);
const ym = (d: string) => d.slice(0, 7).replace("-", ".");

export function stagnation(z: Zone): Stagnation {
  if (z.status === "정비구역 해제") return { score: null, level: "해제", reasons: ["정비구역이 해제됨"] };
  if (z.stageDates["준공"]) return { score: null, level: "준공", reasons: [`${ym(z.stageDates["준공"])} 준공인가`] };
  if (z.status === "준공 추정 (단지명 표기)") return { score: null, level: "준공", reasons: ["위치에 아파트 단지명 표기 (준공 추정)"] };
  if (!z.stageCode) return { score: null, level: "상태 미확인", reasons: ["공공데이터에 현재 단계 정보 없음"] };

  const reasons: string[] = [];
  let score = 0;
  let measured = false;

  // 1) 법정 기한 대비 경과 정도
  const rule = STAGE_RULE[z.stageCode];
  if (rule) {
    const stageStart = z.stageDates[rule.key];
    const designated = z.stageDates["정비구역지정"];
    if (stageStart) {
      const y = yearsSince(stageStart);
      const ratio = y / rule.years;
      score += 50 * ratio;
      measured = true;
      reasons.push(`${rule.label} 후 ${y.toFixed(1)}년째 (법정 기한 ${rule.years}년의 ${ratio.toFixed(1)}배)`);
    } else if (designated) {
      const y = yearsSince(designated);
      const ratio = y / rule.cumulative;
      score += 50 * ratio;
      measured = true;
      reasons.push(`정비구역 지정 후 ${y.toFixed(1)}년째 (${rule.next}까지 누적 기한 ${rule.cumulative}년의 ${ratio.toFixed(1)}배)`);
    }
  }

  // 2) 해제기한 연장 고시 = 법정 기한 안에 다음 단계로 못 간 공식 기록
  const ext = (z.extensions ?? []).slice().sort();
  if (ext.length) {
    score += 25;
    measured = true;
    reasons.push(`정비구역 해제기한 연장 고시 (${ext.map(ym).join(", ")})`);
  }

  // 3) 고시 공백
  const last = z.notices.map((n) => n.date).sort().at(-1);
  if (last && yearsSince(last) > 2) {
    score += 15;
    reasons.push(`최근 고시 ${ym(last)} (2년 넘게 없음)`);
  }

  if (!rule) {
    // 사업시행인가 이후: 법정 기한 없음
    reasons.unshift("사업시행인가 이후 단계 (법정 해제 기한 없음)");
    return { score: null, level: "후반 단계", reasons: reasons.slice(0, 3) };
  }
  if (!measured) return { score: null, level: "상태 미확인", reasons: ["단계별 날짜를 찾지 못함", ...reasons].slice(0, 3) };

  score = Math.min(100, Math.round(score));
  const level: Level = score >= 80 ? "정체" : score >= 50 ? "주의" : "정상";
  return { score, level, reasons: reasons.slice(0, 3) };
}

export const LEVEL_ORDER: Level[] = ["정체", "주의", "정상", "후반 단계", "상태 미확인", "준공", "해제"];
