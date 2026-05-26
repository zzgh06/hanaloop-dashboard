# ARCHITECTURE.md — 시스템 아키텍처

> 상태관리, 렌더링 최적화, API 패턴에 대한 상세 설계 문서

---

## 목차

1. [상태 경계 분리](#1-상태-경계-분리)
2. [데이터 흐름](#2-데이터-흐름)
3. [API 호출 패턴](#3-api-호출-패턴)
4. [렌더링 최적화 전략](#4-렌더링-최적화-전략)
5. [컴포넌트 구현 패턴](#5-컴포넌트-구현-패턴)
6. [Trade-off 정리](#6-trade-off-정리)

---

## 1. 상태 경계 분리

Zustand 역할별 3개 스토어로 명확히 분리한다.

```
Layout/UI 상태 (useUIStore)
├── 사이드바 열림/닫힘
├── 모달 열림/닫힘
└── 로딩 스피너 표시 여부

Filter 상태 (useFilterStore)
├── 선택된 기간 (startMonth, endMonth)
├── 선택된 활동 유형 (전기/원소재/운송/전체)
└── 선택된 회사 (companyId)

Data 상태 (useDataStore)
├── activities 목록
├── emissionFactors 목록
├── companies 목록
└── posts 목록
```

### 리렌더링 경계

| 상태 변경 | 리렌더링 되는 컴포넌트 | 리렌더링 안 되는 컴포넌트 |
|---|---|---|
| 사이드바 열림/닫힘 | Sidebar | 차트, 테이블, KPI 카드 |
| 필터 변경 | 차트, 테이블, KPI 카드 | Sidebar, Modal |
| 데이터 fetch | 차트, 테이블, KPI 카드 | Sidebar, 필터 UI |

---

## 2. 데이터 흐름

```
useUIStore ──→ 레이아웃 컴포넌트 (Sidebar, Modal)
useFilterStore ──→ 필터 컴포넌트 → TanStack Query 파라미터
useDataStore ──→ TanStack Query → API 호출 → 차트/테이블
```

### UI 먼저 → 백엔드 연결 후 전략

```
1. types/index.ts    타입 먼저 확정 (UI와 API 공유)
2. lib/api.ts        가짜 API stub 구현
3. UI 개발           stub 기반으로 모든 화면 완성
4. app/api/*         실제 API Routes 구현
5. 교체              lib/api.ts → 실제 fetch 호출로 교체
```

타입이 처음부터 일치하면 교체 시 수정이 거의 없다.

---

## 3. API 호출 패턴

TanStack Query (react-query) 사용

### 조회 (Query)

```typescript
// hooks/useActivities.ts
export function useActivities() {
  return useQuery({
    queryKey: ['activities'],
    queryFn: fetchActivities,
    staleTime: 1000 * 60 * 5, // 5분 캐싱
  });
}
```

### 쓰기 (Mutation) + Optimistic Update + 롤백

```typescript
export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrUpdatePost,
    onMutate: async (newPost) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previous = queryClient.getQueryData(['posts']);
      queryClient.setQueryData(['posts'], (old) => [...old, newPost]);
      return { previous };
    },
    onError: (err, newPost, context) => {
      // 실패 시 이전 데이터로 롤백
      queryClient.setQueryData(['posts'], context.previous);
    },
  });
}
```

### TanStack Query 키 네이밍

```typescript
queryKey: ['activities']
queryKey: ['activities', id]
queryKey: ['emission-factors']
queryKey: ['companies']
queryKey: ['posts', companyId]
```

### 가짜 API stub 명세 (lib/api.ts)

```typescript
// 네트워크 지연: 200~800ms
// 쓰기 실패 확률: 15%

fetchCountries()           // 국가 목록 조회
fetchCompanies()           // 회사 목록 + 배출량 조회
fetchPosts()               // 게시물 목록 조회
createOrUpdatePost(post)   // 게시물 생성/수정 (15% 실패 + 롤백)
fetchActivities()          // 활동 데이터 조회
fetchEmissionFactors()     // 배출계수 조회
```

---

## 4. 렌더링 최적화 전략

| 대상 | 최적화 방법 | 리렌더링 조건 |
|---|---|---|
| **차트 컴포넌트** | useMemo로 집계 계산 결과 캐싱 | Filter 상태 변경 시에만 재계산 |
| **테이블 행** | React.memo로 개별 행 컴포넌트 감싸기 | 해당 행 데이터 변경 시에만 리렌더링 |
| **KPI 카드** | useMemo로 총합 계산 캐싱 | Data 상태 변경 시에만 재계산 |
| **사이드바** | Layout 상태만 구독 | Data/Filter 상태 변경에 영향 없음 |

```typescript
// 월별 집계 캐싱
const monthlyData = useMemo(() =>
  aggregateByMonth(activities),
  [activities]
);

// 테이블 행 메모이제이션
const ActivityRow = React.memo(({ activity }: { activity: ActivityWithCO2e }) => {
  return <tr>...</tr>;
});
```

---

## 5. 컴포넌트 구현 패턴

**함수형 컴포넌트 + Custom Hook 분리** 패턴 사용

```typescript
// UI만 담당
// components/dashboard/EmissionChart.tsx
export default function EmissionChart({ data }: EmissionChartProps) {
  return <BarChart data={data} />;
}

// 데이터 fetch + 계산 로직 담당
// hooks/useEmissionChart.ts
export function useEmissionChart() {
  const { data: activities } = useActivities();
  const monthlyData = useMemo(() =>
    aggregateByMonth(activities ?? []),
    [activities]
  );
  return { monthlyData };
}
```

컴포넌트는 UI에만 집중하고 비즈니스 로직은 Hook으로 분리한다.
이렇게 하면 테스트 용이성과 재사용성이 높아진다.

---

## 6. Trade-off 정리

| 결정 사항 | 선택 | 이유 |
|---|---|---|
| ORM | Prisma | 레퍼런스 풍부, 빠른 개발 |
| 차트 | Recharts | React 친화적, 래퍼 불필요 |
| 상태관리 | Zustand | 경량, 보일러플레이트 최소 |
| 데이터 패칭 | TanStack Query | 로딩/에러/캐싱 자동 관리 |
| PCF 계산 위치 | 클라이언트 | 데이터 29개 수준, 서버 계산 불필요 |
| pcf_results 테이블 | 제외 | 클라이언트 계산과 역할 중복 |
| 배출계수 UI 수정 | 읽기 전용 | 개발 시간 절약, DB 설계로 버전 관리 증명 |
| 구현 순서 | UI 먼저 → 백엔드 연결 후 | 타입 일치로 교체 시 수정 최소화 |
| E2E 테스트 | 제외 | 시간 제약, 단위 테스트로 핵심 로직만 커버 |

---

*ARCHITECTURE.md v1.0*