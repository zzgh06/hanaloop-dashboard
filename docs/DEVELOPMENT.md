# DEVELOPMENT.md — 개발 가이드

> 구현 단계, 브랜치 전략, 코드 품질 가이드

---

## 목차

1. [구현 단계 (당일 플랜)](#1-구현-단계-당일-플랜)
2. [Git 브랜치 전략](#2-git-브랜치-전략)
3. [코드 품질 가이드](#3-코드-품질-가이드)
4. [테스트 전략](#4-테스트-전략)

---

## 1. 구현 단계 (당일 플랜)

> **전략: UI 먼저 → 백엔드 연결 후**
> 타입을 먼저 확정하고 가짜 API stub으로 UI를 완성한 뒤,
> 실제 API Routes로 교체한다.

### Phase 1 — 기반 세팅 (1~2시간)

- [ ] Next.js 프로젝트 세팅 (TypeScript + Tailwind)
- [ ] Docker Compose 세팅 (Next.js + PostgreSQL)
- [ ] 타입 정의 확정 (types/index.ts)
- [ ] 가짜 API stub 구현 (lib/api.ts)
- [ ] Zustand 스토어 세팅 (useUIStore / useFilterStore / useDataStore)
- [ ] TanStack Query 세팅
- [ ] 공통 UI 컴포넌트 (Button, Input, Select, Badge, LoadingSpinner, Toast)
- [ ] 레이아웃 + 사이드바 구현

### Phase 2 — UI 구현 (3~4시간)

> 가짜 API stub 기반으로 UI 완성 — 실제 DB 없이도 모든 화면 동작

- [ ] PCF 계산 로직 (lib/pcf.ts)
- [ ] 대시보드 KPI 카드 4개
- [ ] 차트 3종 (Stacked Bar / Donut / Line) — Recharts
- [ ] 활동 데이터 테이블 (CO2e 포함)
- [ ] 활동 데이터 입력 폼 + 유효성 검사
- [ ] Post 기능 (메모/노트 + Optimistic Update + 롤백)
- [ ] 배출계수 조회 페이지 (읽기 전용)
- [ ] 로딩 / 에러 / Empty 상태 처리

### Phase 3 — 백엔드 연결 (1~2시간)

> 실제 API Routes 구현 후 lib/api.ts → 실제 fetch로 교체

- [ ] Prisma 스키마 작성 + PostgreSQL 연결
- [ ] Seed 데이터 투입
- [ ] API Routes 구현 (GET/POST/PUT/DELETE)
- [ ] lib/api.ts → 실제 API 호출로 교체
- [ ] 연결 후 동작 검증

### Phase 4 — 보너스 + 마무리 (2~3시간)

- [ ] Excel 임포트 기능 (SheetJS)
- [ ] OpenAPI / Swagger 문서
- [ ] Jest 단위 테스트 (lib/pcf.ts)
- [ ] README 작성 (실행법, 설계, AI 활용 내역, 소요 시간)
- [ ] UI 실행 영상 캡쳐 + 스크린샷
- [ ] 커밋 히스토리 정리

---

## 2. Git 브랜치 전략

### 브랜치 구조

```
main
└── develop
    ├── feature/setup-project       # Phase 1 — 프로젝트 세팅
    ├── feature/types-and-api-stub  # Phase 1 — 타입 정의 + 가짜 API stub
    ├── feature/ui-layout           # Phase 1 — 레이아웃 + 공통 컴포넌트
    ├── feature/ui-dashboard        # Phase 2 — 대시보드 KPI + 차트
    ├── feature/ui-activities       # Phase 2 — 활동 데이터 입력 + 테이블
    ├── feature/ui-emissions        # Phase 2 — 배출량 상세 페이지
    ├── feature/ui-emission-factors # Phase 2 — 배출계수 조회 페이지
    ├── feature/api-routes          # Phase 3 — 실제 API Routes + DB 연결
    ├── feature/excel-import        # Phase 4 — Excel 임포트
    └── feature/docker-swagger      # Phase 4 — Docker Compose + Swagger
```

### 브랜치 역할

| 브랜치 | 역할 | 규칙 |
|---|---|---|
| main | 최종 제출용 | 항상 실행 가능한 상태 유지 |
| develop | 개발 통합 브랜치 | feature 완성 시 merge |
| feature/* | 기능 단위 개발 | Phase별 작업 단위로 분리 |

### 브랜치 네이밍 규칙

```
feature/[기능명]   새 기능
fix/[버그명]       버그 수정
chore/[작업명]     설정, 패키지
docs/[문서명]      문서 작업
```

### 커밋 컨벤션

```
feat:     새로운 기능
fix:      버그 수정
chore:    설정, 패키지 등
style:    스타일 변경
refactor: 리팩토링
docs:     문서 작성
test:     테스트 작성
```

### 커밋 예시 (Phase별)

```bash
# Phase 1
feat: initialize Next.js project with TypeScript and Tailwind
feat: define core types for Activity, EmissionFactor, Company, Post
feat: implement fake API stub with delay and failure simulation
feat: add common UI components (Button, Input, Select, Badge, Toast)
feat: implement sidebar navigation and layout

# Phase 2
feat: add PCF calculation logic (calculateCO2e, aggregateByMonth)
feat: implement dashboard KPI cards with monthly comparison
feat: add stacked bar chart for monthly emissions
feat: add donut chart for emission type breakdown
feat: implement activity data table with CO2e column
feat: add activity input form with validation
feat: implement optimistic update and rollback for post creation

# Phase 3
feat: add Prisma schema and PostgreSQL connection
feat: seed emission factors and activity data
feat: implement GET /api/activities route
feat: implement POST /api/activities route
feat: connect UI to real API routes

# Phase 4
feat: implement Excel import with SheetJS
feat: add Docker Compose for Next.js and PostgreSQL
feat: add OpenAPI/Swagger documentation
test: add unit tests for PCF calculation logic
docs: write README with setup instructions and AI usage
```

---

## 3. 코드 품질 가이드

### 네이밍 규칙

| 대상 | 규칙 | 예시 |
|---|---|---|
| 컴포넌트 파일 | PascalCase | EmissionChart.tsx |
| Hook 파일 | camelCase | useEmissionChart.ts |
| 유틸 파일 | camelCase | pcf.ts |
| 스토어 파일 | camelCase | dataStore.ts |
| 컴포넌트 | PascalCase | EmissionChart |
| Hook | use + PascalCase | useActivities |
| 이벤트 핸들러 | handle + PascalCase | handleSubmit |
| Boolean | is/has/can | isLoading, hasError |
| 상수 | UPPER_SNAKE | MAX_EMISSION_VALUE |
| 타입/인터페이스 | PascalCase | ActivityWithCO2e |
| Zustand 스토어 | use + PascalCase + Store | useDataStore |
| API 함수 | fetch/create/update/delete | fetchActivities |
| TanStack Query 키 | kebab-case 배열 | ['emission-factors'] |

### 폴더 구조

```
app/
├── page.tsx                  # 대시보드
├── activities/page.tsx
├── emissions/page.tsx
├── emission-factors/page.tsx
└── api/
    ├── activities/route.ts
    ├── emission-factors/route.ts
    ├── companies/route.ts
    ├── posts/route.ts
    └── import/route.ts

components/
├── layout/
│   ├── Sidebar.tsx
│   └── Header.tsx
├── dashboard/
│   ├── KpiCard.tsx
│   ├── EmissionChart.tsx
│   ├── BreakdownChart.tsx
│   └── TrendChart.tsx
├── activities/
│   ├── ActivityTable.tsx
│   ├── ActivityForm.tsx
│   ├── ActivityRow.tsx
│   └── ImportButton.tsx
└── ui/
    ├── Button.tsx
    ├── Input.tsx
    ├── Select.tsx
    ├── Badge.tsx
    ├── LoadingSpinner.tsx
    ├── Skeleton.tsx
    └── Toast.tsx

hooks/
├── useActivities.ts
├── useEmissions.ts
├── useEmissionFactors.ts
├── useCompanies.ts
└── usePosts.ts

store/
├── uiStore.ts
├── filterStore.ts
└── dataStore.ts

lib/
├── api.ts       # 가짜 API stub
├── pcf.ts       # PCF 계산 로직
├── db.ts        # Prisma 연결
└── excel.ts     # Excel 파싱

types/
└── index.ts
```

---

## 4. 테스트 전략

### 단위 테스트 (Jest)

```typescript
// __tests__/pcf.test.ts

describe('calculateCO2e', () => {
  it('전기 배출량 계산', () => {
    expect(calculateCO2e(110, 0.456)).toBe(50.16);
  });
  it('원소재 배출량 계산', () => {
    expect(calculateCO2e(230, 2.3)).toBe(529);
  });
  it('운송 배출량 계산', () => {
    expect(calculateCO2e(41, 3.5)).toBe(143.5);
  });
});

describe('aggregateByMonth', () => {
  it('월별 합계 계산', () => { ... });
});

describe('aggregateByType', () => {
  it('유형별 합계 계산', () => { ... });
});
```

### 통합 테스트

```
API Routes
├── GET /api/activities  → 200 + 목록 반환
└── POST /api/activities → 201 + 생성된 데이터 반환
```

### E2E — 시간 제약으로 제외 (trade-off)

---

*DEVELOPMENT.md v1.0*