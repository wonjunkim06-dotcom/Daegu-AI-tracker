import { zones } from "@/lib/zones";
import { stagnation } from "@/lib/score";
import ZoneList from "./ZoneList";

export default function Home() {
  const levels = zones.map((z) => stagnation(z).level);
  const count = (l: string) => levels.filter((x) => x === l).length;

  return (
    <>
      <section className="hero">
        <h1>남구 정비구역 정체 진단</h1>
        <p className="muted">
          대구 남구 재개발·재건축 {zones.length}개 구역을 정체 지수 순으로 보여 줍니다. 정체 지수는 도시정비법 제20조의
          법정 기한, 정비구역 해제기한 연장 고시, 고시 공백으로 계산합니다.
        </p>
        <div className="stats">
          <Stat label="정체 (80점 이상)" value={count("정체")} tone="red" />
          <Stat label="주의 (50~79점)" value={count("주의")} tone="amber" />
          <Stat label="정상·후반 단계" value={count("정상") + count("후반 단계")} tone="blue" />
          <Stat label="상태 미확인" value={count("상태 미확인")} tone="gray" />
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
