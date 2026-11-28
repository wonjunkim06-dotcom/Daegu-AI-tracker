"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { STAGES, shortName, type Zone } from "@/lib/zones";
import { LEVEL_ORDER, stagnation, type Level } from "@/lib/score";
import StageBar from "./StageBar";

type SortKey = "score" | "households" | "zoneNo";

const LEVEL_OPTIONS = ["전체", ...LEVEL_ORDER];

export default function ZoneList({ zones }: { zones: Zone[] }) {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("전체");
  const [type, setType] = useState("전체");
  const [dong, setDong] = useState("전체");
  const [sort, setSort] = useState<SortKey>("score");

  const scored = useMemo(() => zones.map((z) => ({ z, s: stagnation(z) })), [zones]);
  const dongs = useMemo(() => ["전체", ...Array.from(new Set(zones.map((z) => z.dong))).sort()], [zones]);

  const list = useMemo(() => {
    const kw = q.trim();
    const filtered = scored.filter(
      ({ z, s }) =>
        (level === "전체" || s.level === level) &&
        (type === "전체" || z.type === type) &&
        (dong === "전체" || z.dong === dong) &&
        (!kw || z.name.includes(kw) || z.address.includes(kw) || z.zoneNo.includes(kw))
    );
    return filtered.sort((a, b) => {
      if (sort === "score") {
        const byLevel = LEVEL_ORDER.indexOf(a.s.level) - LEVEL_ORDER.indexOf(b.s.level);
        return byLevel || (b.s.score ?? -1) - (a.s.score ?? -1);
      }
      if (sort === "households") return (b.z.households ?? 0) - (a.z.households ?? 0);
      return a.z.zoneNo.localeCompare(b.z.zoneNo);
    });
  }, [scored, q, level, type, dong, sort]);

  return (
    <section>
      <div className="filters">
        <input
          className="search"
          placeholder="구역명, 주소, 구역번호 검색"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select label="진단" value={level} onChange={setLevel} options={LEVEL_OPTIONS} />
        <Select label="유형" value={type} onChange={setType} options={["전체", "재개발", "재건축"]} />
        <Select label="동" value={dong} onChange={setDong} options={dongs} />
        <Select
          label="정렬"
          value={sort}
          onChange={(v) => setSort(v as SortKey)}
          options={["score", "households", "zoneNo"]}
          labels={{ score: "정체 지수 높은 순", households: "세대수 많은 순", zoneNo: "구역번호 순" }}
        />
      </div>

      <p className="muted result-count">{list.length}개 구역</p>

      <ul className="zone-list">
        {list.map(({ z, s }) => (
          <li key={z.id}>
            <Link href={`/zones/${z.id}`} className={`zone-card card-${toneOf(s.level)}`}>
              <div className="zone-top">
                <div>
                  <div className="zone-name">{shortName(z.name)}</div>
                  <div className="muted small">
                    {z.zoneNo} · {z.dong} · {z.type}
                    {z.households ? ` · ${z.households.toLocaleString()}세대` : ""}
                  </div>
                </div>
                <ScoreBadge level={s.level} score={s.score} />
              </div>
              {z.stageCode && s.level !== "준공" ? <StageBar current={z.stageCode} /> : null}
              <div className="reason small">{s.reasons.find((r) => r.includes("연장")) ?? s.reasons[0]}</div>
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="muted">조건에 맞는 구역이 없습니다.</p>}
      <p className="muted small">단계: {STAGES.map((s) => s.label).join(" → ")}</p>
    </section>
  );
}

export function toneOf(level: Level) {
  switch (level) {
    case "정체":
      return "red";
    case "주의":
      return "amber";
    case "정상":
    case "후반 단계":
      return "blue";
    case "준공":
      return "green";
    default:
      return "gray";
  }
}

export function ScoreBadge({ level, score }: { level: Level; score: number | null }) {
  return (
    <span className={`badge badge-${toneOf(level)} score-badge`}>
      {score !== null ? <b>{score}점 </b> : null}
      {level}
    </span>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  labels,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  labels?: Record<string, string>;
}) {
  return (
    <label className="select">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {labels?.[o] ?? o}
          </option>
        ))}
      </select>
    </label>
  );
}
