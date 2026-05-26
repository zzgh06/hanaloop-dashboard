# CLAUDE.md — HanaLoop PCF Dashboard

Claude Code가 이 프로젝트를 이해하고 일관성 있게 작업하기 위한 컨텍스트 파일입니다.

---

## 프로젝트 개요

**HanaLoop PCF Dashboard** — 기업의 탄소 배출 활동 데이터를 입력·계산·시각화하는 PCF 관리 대시보드

- 대상 사용자: 실무 담당자 (데이터 입력), 경영자 (현황 파악)
- 핵심 계산: `CO2e(kgCO2e) = 활동량 × 배출계수`
- 참고 문서: `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md`, `docs/DESIGN.md`

---

## 기술 스택

```
Framework:    Next.js 14+ (App Router)
Language:     TypeScript (strict mode)
Styling:      Tailwind CSS
DB:           PostgreSQL
ORM:          Prisma
차트:          Recharts
데이터 패칭:   TanStack Query (react-query)
상태 관리:     Zustand
Excel 파싱:   SheetJS (xlsx)
컨테이너:     Docker + Docker Compose
API 문서:     next-swagger-doc
```

**금지 라이브러리**: MUI, Ant Design 등 대형 컴포넌트 라이브러리

---

## 폴더 구조

```
hanaloop-dashboard/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                      # 대시보드 메인
│   ├── activities/page.tsx           # 활동 데이터 입력
│   ├── emissions/page.tsx            # 배출량 상세
│   ├── emission-factors/page.tsx     # 배출계수 조회
│   └── api/
│       ├── activities/route.ts
│       ├── emission-factors/route.ts
│       ├── companies/route.ts
│       ├── posts/route.ts
│       └── import/route.ts
├── components/
│   ├── layout/                       # Sidebar, Header
│   ├── dashboard/                    # KpiCard, EmissionChart, BreakdownChart, TrendChart
│   ├── activities/                   # ActivityTable, ActivityForm, ActivityRow, ImportButton
│   └── ui/                           # Button, Input, Select, Badge, LoadingSpinner, Skeleton, Toast
├── hooks/                            # useActivities, useEmissions, useCompanies, usePosts
├── store/                            # uiStore, filterStore, dataStore
├── lib/
│   ├── api.ts                        # 가짜 API stub (지연 + 실패 시뮬레이션)
│   ├── pcf.ts                        # PCF 계산 로직
│   ├── db.ts                         # Prisma 연결
│   └── excel.ts                      # Excel 파싱
├── types/
│   └── index.ts                      # 전체 타입 정의
├── db/
│   └── seed.ts                       # 시드 데이터
├── __tests__/
│   └── pcf.test.ts                   # PCF 계산 단위 테스트
├── docs/                             # PRD, DESIGN, ARCHITECTURE, DEVELOPMENT
├── docker-compose.yml
├── Dockerfile
└── CLAUDE.md
```

---

## 핵심 타입 정의

```typescript
// types/index.ts — 항상 이 타입을 기준으로 작업

export type ActivityType = 'electricity' | 'material' | 'transport';

// 과제 원본 타입
export type Company = {
  id: string;
  name: string;
  country: string;
  emissions: GhgEmission[];
};

export type GhgEmission = {
  yearMonth: string;  // "2025-01"
  source: string;     // electricity | material | transport
  emissions: number;  // kgCO2e
};

export type Post = {
  id: string;
  title: string;
  resourceUid: string; // Company.id
  dateTime: string;    // "2025-01"
  content: string;
};

// 확장 타입
export type Activity = {
  id: string;
  date: string;
  activityTypeId: number;
  activityType?: ActivityType;
  description: string;
  quantity: number;
  unit: string;
  createdAt: string;
};

export type EmissionFactor = {
  id: number;
  activityTypeId: number;
  description: string;
  factor: number;
  unit: string;
  version: number;
  validFrom: string;
  validTo: string | null; // null = 현재 유효
};

export type ActivityWithCO2e = Activity & {
  co2e: number;   // 클라이언트에서 계산된 kgCO2e
  factor: number;
};
```

---

## PCF 계산 로직

```typescript
// lib/pcf.ts — 핵심 계산 공식

// CO2e(kgCO2e) = 활동량 × 배출계수
export function calculateCO2e(quantity: number, factor: number): number {
  return quantity * factor;
}

// 배출계수 기준값
// 전기(한국전력): 0.456 kgCO2e/kWh   → Scope 2
// 플라스틱 1:    2.3   kgCO2e/kg     → Scope 3
// 플라스틱 2:    3.2   kgCO2e/kg     → Scope 3
// 운송(트럭):    3.5   kgCO2e/ton-km → Scope 3

// 단위 변환: tCO2 → kgCO2e (1t = 1,000kg)
```

---

## 상태 관리 구조

Zustand 3개 스토어로 역할 분리:

```
useUIStore     → 사이드바 열림/닫힘, 모달, 로딩 스피너
useFilterStore → 기간 필터, 활동 유형 필터, 회사 필터
useDataStore   → TanStack Query와 연동 (activities, companies, posts, emissionFactors)
```

---

## API 호출 패턴

TanStack Query 사용. `lib/api.ts` (가짜 stub) → Phase 3에서 실제 API Routes로 교체:

```typescript
// 조회
useQuery({ queryKey: ['activities'], queryFn: fetchActivities })

// 쓰기 + Optimistic Update + 롤백
useMutation({
  mutationFn: createOrUpdatePost,
  onMutate: async (newPost) => { /* Optimistic Update */ },
  onError: (err, newPost, context) => { /* 롤백 */ },
})
```

---

## 네이밍 규칙

| 대상 | 규칙 | 예시 |
|---|---|---|
| 컴포넌트 | PascalCase | `EmissionChart` |
| Hook | use + PascalCase | `useActivities` |
| 이벤트 핸들러 | handle + PascalCase | `handleSubmit` |
| Boolean | is/has/can | `isLoading`, `hasError` |
| 상수 | UPPER_SNAKE | `MAX_EMISSION_VALUE` |
| Zustand 스토어 | use + PascalCase + Store | `useDataStore` |
| API 함수 | fetch/create/update/delete | `fetchActivities` |
| TanStack Query 키 | kebab-case 배열 | `['emission-factors']` |

---

## 컴포넌트 패턴

**함수형 컴포넌트 + Custom Hook 분리** 패턴을 일관되게 사용:

```typescript
// UI만 담당 — components/dashboard/EmissionChart.tsx
export default function EmissionChart({ data }: EmissionChartProps) {
  return <BarChart data={data} />;
}

// 로직 담당 — hooks/useEmissionChart.ts
export function useEmissionChart() {
  const { data: activities } = useActivities();
  const monthlyData = useMemo(() => aggregateByMonth(activities ?? []), [activities]);
  return { monthlyData };
}
```

---

## 디자인 시스템 핵심값

```
배경:          #0f1117
카드:          #161b27
브랜드 Green:  #22c55e
전기 차트:     #f59e0b (Amber)
원소재 차트:   #6366f1 (Indigo)
운송 차트:     #0ea5e9 (Sky)
배출 증가:     #ef4444 (Red)
배출 감소:     #22c55e (Green)
텍스트:        #f8fafc / #94a3b8
```

> 상세 디자인 가이드: `docs/DESIGN.md`
> UI 구현 시 `frontend-design`, `UI-UX-Pro-Max` 스킬 활용

---

## 구현 순서 (당일 플랜)

```
Phase 1  기반 세팅     타입 확정 → 가짜 API stub → 공통 UI → 레이아웃
Phase 2  UI 구현       가짜 stub 기반으로 모든 화면 완성
Phase 3  백엔드 연결   Prisma + API Routes → 실제 fetch로 교체
Phase 4  보너스 마무리 Excel 임포트, Docker, Swagger, README, 테스트
```

---

## Git 브랜치 전략

```
main → develop → feature/*

feature/setup-project
feature/types-and-api-stub
feature/ui-layout
feature/ui-dashboard
feature/ui-activities
feature/ui-emissions
feature/ui-emission-factors
feature/api-routes
feature/excel-import
feature/docker-swagger
```

### 커밋 컨벤션

```
feat:     새로운 기능
fix:      버그 수정
chore:    설정, 패키지
style:    스타일 변경
refactor: 리팩토링
docs:     문서 작성
test:     테스트 작성
```

---

## 주요 가정사항 (Assumptions)

- 배출량 단위는 **kgCO2e** 로 통일 (tCO2 입력 시 × 1,000 변환)
- GhgEmission.source는 electricity / material / transport 로 재정의
- Post는 활동 데이터 상세에 메모/노트 형태로 표시
- Company.country는 회사 목록에 국가 배지(Badge)로 표시
- PCF 계산은 클라이언트에서 처리 (DB는 원본 데이터만 저장)
- 배출계수 UI 수정 제외 (읽기 전용)
- 사용자 인증(Auth) 제외

---

## 작업 시 주의사항

- 새 컴포넌트 작성 시 항상 **Custom Hook 분리** 패턴 사용
- 차트 색상은 **전기/원소재/운송 3가지** 일관되게 유지
- 모든 데이터 영역에 **로딩 / 에러 / Empty 상태** 반드시 처리
- 단위(kgCO2e) 는 항상 수치 옆에 표시
- MUI, Ant Design 사용 금지