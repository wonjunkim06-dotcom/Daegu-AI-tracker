import raw from "@/data/namgu_zones.json";

export type ZoneStatus =
  | "진행 중"
  | "확인 필요"
  | "준공 추정 (단지명 표기)"
  | "정비구역 해제";

export type Zone = {
  id: string;
  zoneNo: string;
  name: string;
  type: string; // 재개발 | 재건축
  gu: string;
  dong: string;
  address: string;
  households: number | null;
  stage: string | null;
  stageCode: number | null; // 2~7 (국토부 단계 번호)
  implementer: string | null;
  plannedSupply: number | null;
  status: ZoneStatus;
  completedComplex: string | null;
  note: string | null;
  stageDates: Record<string, string>;
  extensions?: string[]; // 정비구역 해제기한 연장 고시일
  notices: { date: string; title: string; url: string }[];
  summary: string | null;
  risk: { score: number; level: string; factors: string[] } | null;
};

export const zones = raw as Zone[];

// 정비사업 단계 (국토부 데이터의 번호 2~7과 맞춤)
export const STAGES = [
  { code: 2, label: "정비구역지정" },
  { code: 3, label: "추진위" },
  { code: 4, label: "조합설립" },
  { code: 5, label: "사업시행인가" },
  { code: 6, label: "관리처분" },
  { code: 7, label: "착공" },
];

export function getZone(id: string) {
  return zones.find((z) => z.id === id);
}

// 이름 끝의 "재개발정비사업" 등을 떼어 짧게 보여 주기
export function shortName(name: string) {
  return name.replace(/\s*(주택)?\s*(재개발|재건축)정비사업\s*$/, "").trim();
}
