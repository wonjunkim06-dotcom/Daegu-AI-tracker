import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "대구 재개발 AI 레이더",
  description: "대구 남구 재개발·재건축 구역 진행 상황 추적",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <header className="site-header">
          <a href="/" className="logo">대구 재개발 AI 레이더</a>
          <span className="pill">남구 시범</span>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          출처: 공공데이터포털 「대구광역시 남구_재건축재개발현황」(2026.7.12), 국토교통부 「전국 도시정비사업 통합 데이터」(2026.5.18).
          참고용 정보이며 투자 권유가 아닙니다.
        </footer>
      </body>
    </html>
  );
}
