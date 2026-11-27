"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { STAGES, shortName, type Zone } from "@/lib/zones";
import StageBar from "./StageBar";

type SortKey = "stage" | "households" | "zoneNo";

const STATUS_OPTIONS = ["전체", "진행 중", "확인 필요", "준공 추정 (단지명 표기)", "정비구역 해제"];

export default function ZoneList({ zones }: { zones: Zone[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("전체");
  const [type, setType] = useState("전체");
  const [dong, setDong] = useState("전체");
  const [sort, setSort] = useState<SortKey>("stage");

  const dongs = useMemo(
    () => ["전체", ...Array.from(new Set(zones.map((z) => z.dong))).sort()],
    [zones]
  );

  const list = useMemo(() => {
    const kw = q.trim();
    const filtered = zones.filter(
      (z) =>
        (status === "전체" || z.status === status) &&
        (type === "전체" || z.type === type) &&
        (dong === "전체" || z.dong === dong) &&
        (!kw || z.name.includes(kw) || z.address.includes(kw) || z.zoneNo.includes(kw))
    );
    return filtered.sort((a, b) => {
      if (sort === "stage") return (b.stageCode ?? 0) - (a.stageCode ?? 0);
      if (sort === "households") return (b.households ?? 0) - (a.households ?? 0);
      return a.zoneNo.localeCompare(b.zoneNo);
    });
  }, [zones, q, status, type, dong, sort]);

  return (
    <section>
      <div className="filters">
        <input
          className="search"
          placeholder="구역명, 주소, 구역번호 검색"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Select label="상태" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        <Select label="유형" value={type} onChange={setType} options={["전체", "재개발", "재건축"]} />
        <Select label="동" value={dong} onChange={setDong} options={dongs} />
        <Select
          label="정렬"
          value={sort}
          onChange={(v) => setSort(v as SortKey)}
          options={["stage", "households", "zoneNo"]}
          labels={{ stage: "단계 높은 순", households: "세대수 많은 순", zoneNo: "구역번호 순" }}
        />
      </div>

      <p className="muted result-count">{list.length}개 구역</p>

      <ul className="zone-list">
        {list.map((z) => (
          <li key={z.id}>
            <Link href={`/zones/${z.id}`} className="zone-card">
              <div className="zone-top">
                <div>
                  <div className="zone-name">{shortName(z.name)}</div>
                  <div className="muted small">
                    {z.zoneNo} · {z.dong}
                    {z.households ? ` · ${z.households.toLocaleString()}세대` : ""}
                  </div>
                </div>
                <div className="badges">
                  <span className="badge badge-type">{z.type}</span>
                  <StatusBadge status={z.status} />
                </div>
              </div>
              {z.stageCode ? (
                <StageBar current={z.stageCode} />
              ) : (
                <div className="muted small stage-empty">
                  {z.status === "준공 추정 (단지명 표기)" && z.completedComplex
                    ? `준공 추정: ${z.completedComplex}`
                    : z.status === "정비구역 해제"
                    ? "정비구역이 해제된 구역입니다"
                    : "공공데이터에 현재 단계가 없습니다"}
                </div>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="muted">조건에 맞는 구역이 없습니다.</p>}
      <p className="muted small">단계: {STAGES.map((s) => s.label).join(" → ")}</p>
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "진행 중" ? "blue" : status === "확인 필요" ? "amber" : status === "정비구역 해제" ? "red" : "green";
  const text = status === "준공 추정 (단지명 표기)" ? "준공 추정" : status;
  return <span className={`badge badge-${tone}`}>{text}</span>;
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
            {labels?.[o] ?? (o === "준공 추정 (단지명 표기)" ? "준공 추정" : o)}
          </option>
        ))}
      </select>
    </label>
  );
}
