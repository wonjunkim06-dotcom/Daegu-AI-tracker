# 대구 재개발 AI 레이더 (MVP: 리스트 버전)

남구 재개발·재건축 42개 구역을 리스트로 보여 주는 Next.js 웹입니다.

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

## 구조

```
app/
  page.tsx            홈: 요약 숫자 + 구역 리스트
  ZoneList.tsx        검색·필터·정렬 리스트 (클라이언트 컴포넌트)
  StageBar.tsx        6단계 진행바
  zones/[id]/page.tsx 구역 상세 페이지
  globals.css         스타일
lib/zones.ts          데이터 타입, 단계 정의, 헬퍼
data/namgu_zones.json 구역 데이터 (여기만 고치면 화면이 바뀜)
```

## 데이터 채우는 법

`data/namgu_zones.json`에서 구역마다 아래 칸을 채우면 상세 페이지에 바로 나타납니다.

- `stageDates`: `{ "정비구역지정": "2017-05-02", "추진위": "2019-03-11" }`
- `notices`: `[{ "date": "2019-03-11", "title": "추진위원회 승인 고시", "url": "https://..." }]`
- `summary`: AI 3줄 요약
- `risk`: `{ "score": 72, "level": "높음", "factors": ["...", "...", "..."] }`

## 배포

GitHub에 올린 뒤 Vercel에서 저장소를 연결하면 무료로 배포됩니다.
