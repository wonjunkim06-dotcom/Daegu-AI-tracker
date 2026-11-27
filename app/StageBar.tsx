import { STAGES } from "@/lib/zones";

export default function StageBar({ current }: { current: number }) {
  return (
    <ol className="stagebar" aria-label="사업 단계">
      {STAGES.map((s) => {
        const state = s.code < current ? "done" : s.code === current ? "now" : "todo";
        return (
          <li key={s.code} className={`step step-${state}`}>
            <span className="dot" />
            <span className="step-label">{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
