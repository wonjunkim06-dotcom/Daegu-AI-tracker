import { zones } from "@/lib/zones";
import ZoneList from "./ZoneList";

export default function Home() {
  const count = (s: string) => zones.filter((z) => z.status === s).length;

  return (
    <>
      <section className="hero">
        <h1>남구 재개발·재건축 {zones.length}개 구역</h1>
        <p className="muted">
          공공데이터 두 개를 합쳐도 절반 이상은 현재 상태를 알 수 없습니다. 구역을 눌러 자세히 보세요.
        </p>
        <div className="stats">
          <Stat label="진행 중" value={count("진행 중")} tone="blue" />
          <Stat label="확인 필요" value={count("확인 필요")} tone="amber" />
          <Stat label="준공 추정" value={count("준공 추정 (단지명 표기)")} tone="green" />
          <Stat label="구역 해제" value={count("정비구역 해제")} tone="red" />
        </div>
      </section>
      <ZoneList zones={zones} />
    </>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={`stat stat-${tone}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
