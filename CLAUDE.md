# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## 프로젝트 개요

**HanaLoop PCF Dashboard** — 기업의 탄소 배출 활동 데이터를 입력·계산·시각화하는 PCF 관리 대시보드

- 핵심 계산: `CO2e(kgCO2e) = 활동량 × 배출계수`
- 상세 기획: `docs/PRD.md` / `docs/ARCHITECTURE.md` / `docs/DEVELOPMENT.md` / `docs/DESIGN.md`

---

## 개발 명령어

```bash
# 개발 서버
npm run dev

# 빌드
npm run build

# 린트
npm run lint

# 타입 체크
npx tsc --noEmit

# 테스트 전체 실행
npm test

# 단일 테스트 파일 실행
npx vitest __tests__/pcf.test.ts

# DB 마이그레이션
npx prisma migrate dev

# 시드 데이터 투입
npx tsx db/seed.ts

# Docker로 전체 환경 실행
docker compose up
```

---

## 기술 스택

- Next.js 16 (App Router) + TypeScript strict mode
- Tailwind CSS (MUI, Ant Design 등 대형 컴포넌트 라이브러리 **사용 금지**)
- PostgreSQL 15 + Prisma ORM v7
- TanStack Query (데이터 패칭) + Zustand (UI 상태)
- Recharts (차트) / SheetJS (Excel 파싱)
- Vitest (테스트)

---

## 아키텍처 핵심 결정

### PCF 계산 위치: 클라이언트
DB는 원본 데이터(`quantity`, `factor`)만 저장하고, CO2e 계산은 `lib/pcf.ts`에서 클라이언트가 처리한다. `pcf_results` 테이블 없음.

### API 교체 전략 (완료)
Phase 2에서 `lib/api.ts`를 가짜 stub(지연 200~800ms, 쓰기 15% 실패 확률)으로 구현했고, Phase 4에서 실제 `app/api/*` Routes + Prisma로 교체 완료. `lib/api.ts`는 공통 `apiFetch<T>` 헬퍼 기반의 실제 fetch 함수로 운영 중. 함수 시그니처는 stub과 동일하게 유지.

### Zustand 스토어 분리 경계
3개 스토어는 리렌더링 경계를 의도적으로 분리한다:
- `useUIStore` — 사이드바/모달만 구독 → 차트/테이블 리렌더링 없음
- `useFilterStore` — 필터 변경 시 차트/테이블만 재계산
- `useDataStore` — TanStack Query 연동, 서버 상태 관리

### Optimistic Update 패턴
Post 생성/수정은 15% 실패 확률이 있어 항상 `onMutate` → `onError` 롤백 패턴으로 구현한다. 다른 mutation에는 적용하지 않는다.

---

## 컴포넌트 패턴

모든 컴포넌트는 **UI 컴포넌트 + Custom Hook 분리** 패턴을 사용한다.
순수 UI 컴포넌트(props만 받는 컴포넌트)는 `React.memo`로 래핑하여 불필요한 리렌더링을 방지한다:

```typescript
// components/dashboard/EmissionChart.tsx — UI만, memo 래핑
import { memo } from 'react';

const EmissionChart = memo(function EmissionChart({ data }: EmissionChartProps) {
  ...
});
export default EmissionChart;

// hooks/useEmissionChart.ts — fetch + 계산 로직만
export function useEmissionChart() {
  const { data: activities } = useActivities();
  const monthlyData = useMemo(() => aggregateByMonth(activities ?? []), [activities]);
  return { monthlyData };
}
```

차트 컴포넌트 내부에서 직접 `useQuery`를 호출하지 않는다.

---

## 데이터 상태 처리 원칙

모든 데이터 영역에 **로딩(Skeleton) / 에러(재시도 버튼) / Empty State** 를 반드시 처리한다. TanStack Query의 `isLoading`, `isError`, `data?.length === 0`으로 분기.

---

## 디자인 시스템 핵심값

다크테마 배경 레이어:
```
#0f1117  페이지 배경
#161b27  카드, 사이드바
#1e2433  호버, 활성 카드
#252d3d  구분선, 입력 필드 테두리
```

차트 색상 (전 차트에서 일관 유지):
```
#f59e0b  전기 (Amber)
#6366f1  원소재 (Indigo)
#0ea5e9  운송 (Sky)
```

- `#22c55e` (HanaLoop Green)은 CTA 버튼·활성 상태 전용 — 차트 데이터 색상으로 사용 금지
- 배출 증가: `#ef4444` / 배출 감소: `#22c55e`
- 단위(kgCO₂e)는 항상 수치 옆에 표시
- KPI 수치: `text-[32px] font-bold`

상세 Tailwind 클래스 레퍼런스 → `docs/DESIGN.md` §10

---

## 주요 타입

`types/index.ts`가 유일한 타입 소스. 핵심 관계:
- `Activity.activityTypeId` → `EmissionFactor.activityTypeId` (배출계수 lookup)
- `ActivityWithCO2e` = `Activity` + `co2e`(클라이언트 계산값) + `factor`
- `GhgEmission.source`는 `electricity | material | transport`로 재정의 (과제 원본과 상이)
- `EmissionFactor.validTo = null`이면 현재 유효한 배출계수
- `Post.resourceUid` = `Company.id` (회사+월 메모 연결)

---

## 네이밍 규칙

| 대상 | 규칙 |
|---|---|
| Zustand 스토어 | `useDataStore`, `useUIStore`, `useFilterStore` |
| TanStack Query 키 | kebab-case 배열: `['emission-factors']`, `['posts', companyId]` |
| API 함수 | `fetch*` / `create*` / `update*` / `delete*` |
| 이벤트 핸들러 | `handle` + PascalCase |
