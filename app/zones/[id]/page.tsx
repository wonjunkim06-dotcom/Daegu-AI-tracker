import Link from "next/link";
import { notFound } from "next/navigation";
import { getZone, shortName, zones } from "@/lib/zones";
import { stagnation } from "@/lib/score";
import StageBar from "../../StageBar";
import { ScoreBadge } from "../../ZoneList";

export function generateStaticParams() {
  return zones.map((z) => ({ id: z.id }));
}

const ALTERNATIVES = [
  "가로주택정비사업",
  "소규모재건축사업",
  "자율주택정비사업",
  "도시재생 사업 (주거지지원형 등)",
  "집수리 지원",
  "청년·창업 연계 재생 (청년 창업가 주거 + 소규모 작업공간)",
];

export default async function ZonePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const z = getZone(id);
  if (!z) notFound();
  const s = stagnation(z);
  const showAlternatives = s.level === "정체" || s.level === "해제";

  return (
    <article className="detail">
      <Link href="/" className="back">← 목록으로</Link>

      <div className="zone-top">
        <div>
          <h1>{shortName(z.name)}</h1>
          <p className="muted">{z.zoneNo} · {z.name}</p>
        </div>
        <ScoreBadge level={s.level} score={s.score} />
      </div>

      <section className="panel">
        <h2>정체 진단</h2>
        {s.score !== null && (
          <div className="meter" aria-label={`정체 지수 ${s.score}점`}>
            <div className={`meter-fill meter-${s.level}`} style={{ width: `${s.score}%` }} />
          </div>
        )}
        <ol className="reasons">
          {s.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
        <p className="muted small">
          정체 지수는 해제 예측이 아니라 법이 정한 속도보다 얼마나 늦은지를 나타냅니다. (도시정비법 제20조 기준)
        </p>
      </section>

      <section className="panel">
        <h2>현재 단계</h2>
        {z.stageCode ? (
          <StageBar current={z.stageCode} />
        ) : (
          <p className="muted">공공데이터에 현재 단계 정보가 없습니다.</p>
        )}
      </section>

      {showAlternatives && (
        <section className="panel">
          <h2>검토해 볼 대안 사업</h2>
          <ul>
            {ALTERNATIVES.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className="muted small">구역 면적·노후도·동의율 요건 확인이 필요합니다.</p>
        </section>
      )}

      <section className="panel">
        <h2>고시 타임라인</h2>
        {z.notices.length ? (
          <ul className="timeline">
            {z.notices.map((n) => (
              <li key={n.url + n.date}>
                <span className="muted small">{n.date}</span>{" "}
                <a href={n.url} target="_blank" rel="noreferrer">{n.title}</a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">수집된 고시가 없습니다.</p>
        )}
      </section>

      <section className="panel">
        <h2>기본 정보</h2>
        <dl className="info">
          <dt>위치</dt><dd>{z.address}</dd>
          <dt>세대수</dt><dd>{z.households ? `${z.households.toLocaleString()}세대` : "-"}</dd>
          <dt>사업시행자</dt><dd>{z.implementer ?? "-"}</dd>
          {z.completedComplex && (<><dt>단지명</dt><dd>{z.completedComplex}</dd></>)}
          {z.note && (<><dt>비고</dt><dd>{z.note}</dd></>)}
        </dl>
      </section>
    </article>
  );
}
