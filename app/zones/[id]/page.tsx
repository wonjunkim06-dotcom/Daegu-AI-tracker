import Link from "next/link";
import { notFound } from "next/navigation";
import { getZone, shortName, zones } from "@/lib/zones";
import StageBar from "../../StageBar";
import { StatusBadge } from "../../ZoneList";

export function generateStaticParams() {
  return zones.map((z) => ({ id: z.id }));
}

export default async function ZonePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const z = getZone(id);
  if (!z) notFound();

  return (
    <article className="detail">
      <Link href="/" className="back">← 목록으로</Link>

      <div className="zone-top">
        <div>
          <h1>{shortName(z.name)}</h1>
          <p className="muted">{z.name}</p>
        </div>
        <div className="badges">
          <span className="badge badge-type">{z.type}</span>
          <StatusBadge status={z.status} />
        </div>
      </div>

      <section className="panel">
        <h2>현재 단계</h2>
        {z.stageCode ? (
          <StageBar current={z.stageCode} />
        ) : (
          <p className="muted">공공데이터에 현재 단계 정보가 없습니다. 확인되는 대로 업데이트합니다.</p>
        )}
      </section>

      <section className="panel">
        <h2>AI 요약</h2>
        <p className={z.summary ? "" : "muted"}>{z.summary ?? "요약 준비 중입니다."}</p>
      </section>

      <section className="panel">
        <h2>정체 지수</h2>
        {z.risk ? (
          <>
            <p className="risk">{z.risk.score}점 · {z.risk.level}</p>
            <ul>{z.risk.factors.map((f) => <li key={f}>{f}</li>)}</ul>
          </>
        ) : (
          <p className="muted">단계별 날짜를 모으는 중입니다. 날짜가 채워지면 계산됩니다.</p>
        )}
      </section>

      <section className="panel">
        <h2>기본 정보</h2>
        <dl className="info">
          <dt>구역번호</dt><dd>{z.zoneNo}</dd>
          <dt>위치</dt><dd>{z.address}</dd>
          <dt>세대수</dt><dd>{z.households ? `${z.households.toLocaleString()}세대` : "-"}</dd>
          <dt>사업시행자</dt><dd>{z.implementer ?? "-"}</dd>
          {z.completedComplex && (<><dt>단지명</dt><dd>{z.completedComplex}</dd></>)}
          {z.note && (<><dt>비고</dt><dd>{z.note}</dd></>)}
        </dl>
      </section>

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
          <p className="muted">아직 수집된 고시가 없습니다.</p>
        )}
      </section>
    </article>
  );
}
