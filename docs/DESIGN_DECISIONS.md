# 설계 결정 및 기술 노트

> HanaLoop PCF Dashboard 개발 과정에서 세운 가정, 아키텍처 선택 배경, 트레이드오프를 기록한다.

---

## 1. 질문한 내용 / 세운 가정

### PCF 계산 위치
**질문**: CO₂e 계산을 서버에서 할지, 클라이언트에서 할지?

**결정**: 클라이언트 계산 (`lib/pcf.ts`)

**배경**:
- 배출계수는 `validTo = null`인 현재 유효한 값 하나만 사용 → 단순 곱셈
- DB에 `pcf_results` 테이블을 두면 배출계수 개정 시 재계산 트리거가 필요해 복잡도 증가
- 클라이언트에서 매번 계산해도 데이터 건수(수십~수백 건)가 작아 성능 문제 없음

**가정**: 활동 데이터는 수천 건 이하. 만 건 이상이면 서버 사이드 집계로 전환 검토 필요.

---

### API 설계 전략
**질문**: 가짜 stub을 먼저 쓸지, 처음부터 실제 API를 붙일지?

**결정**: Phase 2에서 stub → Phase 4에서 실제 API 교체

**배경**:
- 백엔드 없이 UI를 먼저 완성하면 DB 연결 전에 전체 UX 검증 가능
- `lib/api.ts`의 함수 시그니처를 stub과 실제 구현에서 동일하게 유지 → 교체 시 컴포넌트/훅 코드 수정 없음

**가정**: `fetchActivities()`, `createActivity()` 등 함수 시그니처는 고정. 반환 타입은 `types/index.ts`가 단일 소스.

---

### 인증 없음
**질문**: 로그인/세션 관리가 필요한가?

**결정**: MVP에서는 인증 생략

**배경**:
- 과제 스코프가 PCF 데이터 관리 대시보드이며, 내부 도구 성격
- Next.js middleware 기반 인증 추가는 `middleware.ts` + NextAuth 패턴으로 확장 가능

**트레이드오프**: 현재 API Routes는 누구나 호출 가능. 실 운영 시 반드시 인증 추가 필요.

---

## 2. 아키텍처 개요

```
브라우저
  └── Next.js 16 App Router (SSR + CSR 혼합)
        ├── 페이지 컴포넌트 (app/ — Client Component)
        ├── 레이아웃 (Sidebar, Header, ToastWrapper)
        ├── 커스텀 훅 (hooks/ — 데이터 패칭 + 계산)
        ├── 상태 관리 (Zustand 3개 스토어)
        └── API Routes (app/api/ — Route Handlers)
              └── Prisma ORM v7
                    └── PostgreSQL 15
```

**레이어 규칙**:
- 컴포넌트는 데이터를 직접 `fetch`하지 않는다 → 반드시 커스텀 훅 경유
- 커스텀 훅은 TanStack Query를 통해 `lib/api.ts` 함수를 호출
- `lib/api.ts`는 Next.js API Routes(`/api/*`)에만 의존
- API Routes는 Prisma를 통해 DB에 접근

---

## 3. 상태 경계 (State Boundaries)

Zustand 스토어 3개는 **리렌더링 경계**를 의도적으로 분리한다.

| 스토어 | 담당 상태 | 구독 컴포넌트 | 목적 |
|---|---|---|---|
| `useUIStore` | `isSidebarOpen`, `activeModal`, `toasts` | Sidebar, Header, ToastWrapper | 레이아웃 변경이 차트/테이블 리렌더를 유발하지 않도록 격리 |
| `useFilterStore` | `selectedType`, `dateRange`, `selectedCompanyId` | EmissionsPage, useEmissions | 필터 변경 시 차트/테이블만 재계산 |
| `useDataStore` | (현재 미사용 — TanStack Query가 서버 상태 담당) | — | 향후 낙관적 UI 확장용 |

**TanStack Query** 는 서버 상태(캐시)를 담당한다:
- `staleTime: 30_000` — 30초간 네트워크 재요청 없음
- `retry: 1` — 실패 시 1회 재시도
- `refetchOnWindowFocus: false` — 탭 전환 시 자동 재요청 없음

---

## 4. 데이터 흐름 요약

```
DashboardPage
  → useDashboard()
      → useActivities()
          → useQuery(['activities'], fetchActivities)
              → GET /api/activities → Prisma → PostgreSQL
          → useEmissionFactors()
              → useQuery(['emission-factors'], fetchEmissionFactors)
          → lib/pcf.ts: toActivitiesWithCO2e(activities, factors)
      → lib/pcf.ts: aggregateByMonth(), aggregateByType()
  → useEmissions()
      → useActivities() (캐시 공유 — 네트워크 요청 없음)
      → useFilterStore: selectedType, dateRange 적용
```

**캐시 공유**: `useActivities()`는 쿼리 키 `['activities']`를 사용한다. 여러 훅/컴포넌트에서 동시에 구독해도 네트워크 요청은 1회만 발생한다.

---

## 5. 렌더링 최적화 설명

### React.memo 적용 대상

Phase 5에서 아래 컴포넌트에 `React.memo` 적용 완료:

| 컴포넌트 | 이유 |
|---|---|
| `EmissionChart` | `data: MonthlyEmission[]` props만 받음. 부모(DashboardPage)가 리렌더될 때 data가 동일하면 재렌더 불필요 |
| `BreakdownChart` | 동일 |
| `TrendChart` | 동일 |
| `KpiCard` | `title, value, unit, change, badge` props만 받음 |
| `ActivityTable` | `data, deletingId, onEdit, onDelete, onNote` — 콜백은 페이지 레벨에서 정의됨 |

### useMemo 적용 위치

| 훅 | 계산 | 의존성 |
|---|---|---|
| `useActivities` | `toActivitiesWithCO2e()` | `[activitiesQuery.data, currentFactors]` |
| `useDashboard` | `totalEmissions`, `maxEmissionType`, `currentMonthTotal`, `annualEmissions` | `[activitiesWithCO2e]` |
| `useEmissions` | `filtered`, `monthlyData`, `typeData` | `[activitiesWithCO2e, selectedType, dateRange]` |

---

## 6. 어떤 부분이 언제 리렌더링되는지

```
useUIStore.isSidebarOpen 변경
  → Sidebar 리렌더 (너비 전환 애니메이션)
  → Header 리렌더 (없음 — toggleSidebar만 구독)
  → 차트/테이블: 리렌더 없음 ✅

useFilterStore.selectedType 변경
  → EmissionsPage 리렌더
      → useEmissions 재계산 (useMemo)
      → EmissionChart, EmissionDetailTable 리렌더
  → DashboardPage: 리렌더 없음 ✅

TanStack Query ['activities'] 캐시 무효화 (CRUD 후)
  → useActivities를 구독하는 모든 컴포넌트 리렌더
  → DashboardPage, ActivitiesPage, EmissionsPage 동시 갱신
```

---

## 7. 시간 제약으로 인한 트레이드오프 / 생략 사항

| 항목 | 현재 상태 | 이상적 구현 |
|---|---|---|
| **인증** | 없음 | NextAuth + JWT, RBAC |
| **페이지네이션** | 클라이언트 페이지네이션 (10개씩) | 서버 커서 기반 페이지네이션 |
| **검색** | 없음 | 활동 데이터 키워드 검색 |
| **Excel 내보내기** | 없음 | SheetJS로 현재 뷰 XLSX 다운로드 |
| **탄소세 계산기** | 없음 (Post-MVP 계획) | 배출량 × 탄소세 단가 |
| **다중 회사 비교** | 없음 | 여러 회사 배출량 나란히 비교 |
| **E2E 테스트** | 없음 | Playwright 기반 |
| **Optimistic Update** | Post만 적용 | 모든 mutation에 적용 가능 |
| **에러 바운더리** | 없음 (isError 분기로 대체) | React Error Boundary 컴포넌트 |

---

## 8. 디자인 의도

### 레이아웃

- **다크 테마 고정**: 탄소 관련 데이터는 주로 B2B 내부 대시보드에서 사용. 장시간 모니터링에 적합한 다크 UI 선택
- **사이드바 토글**: 데스크톱에서 `w-56` ↔ `w-14` 전환으로 콘텐츠 영역 최대화 가능. 모바일에서는 overlay 방식
- **배경 레이어 4단계**: `#0f1117(페이지) → #161b27(카드) → #1e2433(호버) → #252d3d(테두리)` — 깊이감 표현

### 색상 의도

| 색상 | 역할 | 이유 |
|---|---|---|
| `#22c55e` (Green) | CTA 버튼, 활성 상태, 배출 감소 | 브랜드 컬러. 데이터 차트에 사용 금지 — 의미 혼동 방지 |
| `#ef4444` (Red) | 배출 증가, 에러 | 위험 신호 |
| `#f59e0b` (Amber) | 전기 | 전력 → 에너지 연상 |
| `#6366f1` (Indigo) | 원소재 | 물질 → 안정적 중간색 |
| `#0ea5e9` (Sky) | 운송 | 이동 → 하늘/바다 연상 |

### 인터랙션

- **Toast 알림**: 성공/실패 피드백을 3초 자동 소멸로 처리. 사용자가 액션을 취했을 때만 표시
- **Optimistic Update (Post)**: 메모 저장 시 즉각 반영 → 실패 시 롤백. 네트워크 지연 체감 없음
- **로딩 → Skeleton**: 빈 화면 대신 레이아웃 형태를 유지하는 Skeleton으로 CLS(Cumulative Layout Shift) 방지
- **ActivityTable 페이지네이션**: 10개씩 클라이언트 분할. 전체 데이터가 이미 캐시에 있으므로 서버 요청 없이 즉시 전환

### 모션

- 사이드바 너비 전환: `transition-all duration-200` (200ms ease) — 빠르게 반응하되 갑작스럽지 않음
- 모바일 backdrop: 즉시 표시 (모션 없음) — 오버레이는 빠른 피드백이 더 중요
- Skeleton 펄스: Tailwind `animate-pulse` — 로딩 중임을 부드럽게 인지
