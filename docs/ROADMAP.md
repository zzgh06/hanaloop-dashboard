# ROADMAP — HanaLoop PCF Dashboard

> **문서 버전**: v1.4
> **작성일**: 2026-05-26
> **최종 수정**: 2026-05-26
> **기준 문서**: [PRD.md](./PRD.md)

---

## 개발 원칙

골격 → 공통 모듈 → 핵심 기능 → 추가 기능 → 마무리 순서로 진행한다.
각 단계가 완료되어야 다음 단계로 진입한다. 앞 단계의 기반 없이 핵심 기능을 개발하면
구조적 불일치와 반복 수정이 발생한다.

---

## Phase 1 — 프로젝트 초기 설정 (골격 구축) ✅ 완료

> **왜 먼저 해야 하는가**: 타입 정의와 폴더 구조가 확정되어야 이후 모든 코드가 같은 계약(Contract)을 공유할 수 있다.
> 골격 없이 기능을 개발하면 나중에 구조를 바꿀 때 전체 코드를 뜯어고쳐야 한다.

**예상 소요 시간**: 1 ~ 1.5시간

### 작업 목록

| # | 작업 | 세부 내용 | 상태 |
|---|---|---|---|
| 1-1 | Next.js 프로젝트 생성 | App Router + TypeScript strict mode | ✅ |
| 1-2 | 패키지 설치 | Tailwind CSS, Prisma, TanStack Query, Zustand, Recharts, SheetJS | ✅ |
| 1-3 | 폴더 구조 생성 | `app/`, `components/`, `hooks/`, `store/`, `lib/`, `types/`, `db/`, `__tests__/` | ✅ |
| 1-4 | 전체 타입 정의 | `types/index.ts` — Activity, EmissionFactor, Company, GhgEmission, Post, ActivityWithCO2e | ✅ |
| 1-5 | DB 스키마 작성 | `prisma/schema.prisma` — activity_types, emission_factors, activities 테이블 | ✅ |
| 1-6 | Docker Compose 작성 | Next.js + PostgreSQL 컨테이너 구성 | ✅ |
| 1-7 | 환경 변수 설정 | `.env` — DATABASE_URL (gitignore 처리) | ✅ |
| 1-8 | ESLint / Prettier 설정 | no-any 규칙, eslint-config-prettier 통합 | ✅ |
| 1-9 | Git 브랜치 초기화 | `master → develop → feature/setup-project` 전략 수립 | ✅ |

### 완료 기준

- [x] `npm run dev` 실행 시 빈 페이지 오류 없이 렌더링
- [x] `tsc --noEmit` 컴파일 에러 없음
- [x] `types/index.ts`에 PRD 기준 전체 타입 정의 완료
- [x] `prisma validate` 통과 (Prisma v7 구조)
- [x] `.env` gitignore 처리 완료

### 실제 구현 메모

- **Next.js 16.2.6** (계획: 14+) — create-next-app 최신 버전 사용
- **Prisma v7** — 기존 `@prisma/client` 직접 import 방식 대신 `@prisma/adapter-pg` 드라이버 어댑터 방식으로 변경. client 파일은 `lib/generated/prisma/client.ts`에 생성됨
- **패키지 매니저**: yarn → npm으로 통일
- `.env.example` 미커밋 (사용자 요청)

---

## Phase 2 — 공통 모듈 / 컴포넌트 개발 ✅ 완료

> **왜 먼저 해야 하는가**: 화면마다 Button, Skeleton, Toast를 따로 만들면 일관성이 깨진다.
> 가짜 API stub을 먼저 만들면 백엔드 없이도 모든 화면을 완전히 개발할 수 있다.

**예상 소요 시간**: 1.5 ~ 2시간

### 작업 목록

| # | 작업 | 세부 내용 | 상태 |
|---|---|---|---|
| 2-1 | 가짜 API stub | `lib/api.ts` — 200~800ms 지연 + 15% 쓰기 실패 시뮬레이션 | ✅ |
| 2-2 | PCF 계산 로직 | `lib/pcf.ts` — `calculateCO2e`, `aggregateByMonth`, `aggregateByType` | ✅ |
| 2-3 | Zustand 스토어 | `store/uiStore`, `filterStore`, `dataStore` | ✅ |
| 2-4 | TanStack Query 설정 | `app/providers.tsx` — `QueryClientProvider` 래핑, 기본 옵션 설정 | ✅ |
| 2-5 | 공통 UI 컴포넌트 | `Button`, `Input`, `Select`, `Badge`, `LoadingSpinner`, `Skeleton`, `Toast` | ✅ |
| 2-6 | 레이아웃 컴포넌트 | `Sidebar`, `Header`, `ToastWrapper` — 사이드바 4개 메뉴 네비게이션 | ✅ |
| 2-7 | Custom Hooks | `useActivities`, `useEmissions`, `useEmissionFactors`, `useCompanies`, `usePosts` | ✅ |
| 2-8 | PCF 단위 테스트 | `__tests__/pcf.test.ts` — Vitest 설치 + 계산 로직 검증 6개 | ✅ |

### 완료 기준

- [x] 공통 UI 컴포넌트 브라우저에서 렌더링 확인
- [x] 가짜 stub 호출 시 랜덤 지연 + 실패 동작 확인
- [x] 사이드바 4개 메뉴 링크 이동 동작
- [x] `npm test` 통과 — PCF 계산 단위 테스트 6개 PASS

### 실제 구현 메모

- **테스트 프레임워크**: Jest 대신 **Vitest** 채택 — Next.js 16 + moduleResolution:bundler 환경과 호환성 우수. `vitest.config.ts`에 `@/*` alias 설정 포함
- **Toast 아키텍처**: `Toast.tsx`는 순수 UI 컴포넌트(props 주입), `ToastWrapper.tsx`가 `useUIStore` 연결 — UI·Store 분리
- **타입 추가**: `MonthlyEmission`, `TypeEmission`, `ToastMessage` 3개 타입을 `types/index.ts`에 추가
- **브랜치**: `feature/phase2-common-modules` → `develop` → `master` 머지 완료
- **lucide-react** 추가 설치 (Sidebar 아이콘)

---

## Phase 3 — 핵심 기능 개발 ✅ 완료

> **왜 이 순서인가**: 공통 모듈이 완성된 상태에서 화면을 쌓아 올려야 일관성 있는 UX가 나온다.
> 가짜 stub 기반으로 UI를 먼저 완성하면 백엔드 연결 시 UI 수정 없이 API만 교체하면 된다.

**예상 소요 시간**: 3 ~ 4시간

### 작업 목록

| # | 작업 | 세부 내용 | 상태 |
|---|---|---|---|
| 3-1 | 대시보드 KPI 카드 | `KpiCard` x4 — 총배출량, 최대배출유형, 이번달, 누적연간 | ✅ |
| 3-2 | 대시보드 차트 | `EmissionChart`(Stacked Bar), `BreakdownChart`(Donut), `TrendChart`(Line) | ✅ |
| 3-3 | 활동 데이터 목록 | `ActivityTable` — CO2e 컬럼 포함, 페이지네이션 | ✅ |
| 3-4 | 활동 데이터 입력 폼 | `ActivityForm` — React Hook Form + Zod 유효성 검사 | ✅ |
| 3-5 | 배출량 상세 페이지 | 기간·유형·회사 필터 + 월별 Bar Chart + 상세 테이블 | ✅ |
| 3-6 | 배출계수 조회 페이지 | 읽기 전용 테이블 — 버전 이력 표시 | ✅ |
| 3-7 | Post(메모/노트) 기능 | 활동 행 클릭 시 노트 패널, Optimistic Update + 롤백 | ✅ |
| 3-8 | 로딩 / 에러 / Empty 처리 | 모든 데이터 영역에 3가지 상태 UI 필수 적용 | ✅ |

### 완료 기준

- [x] 대시보드 KPI 4개 올바른 수치 표시 (kgCO2e 단위)
- [x] 차트 3종 전기(Amber) / 원소재(Indigo) / 운송(Sky) 색상 일관 적용
- [x] 활동 데이터 CRUD 전체 동작 (생성·수정·삭제)
- [x] 유효성 오류 시 필드별 에러 메시지 표시
- [x] 저장 실패 시 Toast 알림 + 이전 상태로 롤백
- [x] 모든 화면 로딩 중 Skeleton, 에러 시 재시도 버튼, 데이터 없을 때 Empty State 표시

### 실제 구현 메모

- **차트 색상**: `#f59e0b`(전기 Amber) / `#6366f1`(원소재 Indigo) / `#0ea5e9`(운송 Sky) 전 차트 일관 적용
- **ActivityForm**: React Hook Form + Zod 스키마 검증, 유형별 단위 자동 설정 (`UNIT_MAP`)
- **Post Optimistic Update**: `onMutate` → 임시 ID 삽입 → `onError` 롤백 → `onSettled` 캐시 무효화
- **ErrorState / EmptyState**: 공통 컴포넌트 분리 후 전 페이지 적용 (`components/ui/`)
- **브랜치**: `feature/phase3-core-features` → `develop` → `master` 머지 완료

---

## Phase 4 — 추가 기능 개발 ✅ 완료

> **왜 이 순서인가**: 핵심 UI가 완성된 후 실제 백엔드를 붙여야 UI 수정이 최소화된다.
> Excel 임포트와 Swagger는 핵심 기능에 의존하므로 이후에 작업한다.

**예상 소요 시간**: 2 ~ 3시간

### 작업 목록

| # | 작업 | 세부 내용 | 상태 |
|---|---|---|---|
| 4-1 | API Routes 구현 | `app/api/activities/`, `emission-factors/`, `companies/`, `posts/` | ✅ |
| 4-2 | DB 연결 교체 | `lib/api.ts` stub → 실제 Prisma 기반 fetch로 교체 | ✅ |
| 4-3 | 시드 데이터 작성 | `db/seed.ts` — 배출계수 4종 + 샘플 활동 데이터 | ✅ |
| 4-4 | Excel 임포트 | `ImportButton` + `POST /api/import` — SheetJS 파싱 후 DB 저장 | ✅ |
| 4-5 | Swagger 문서화 | `next-swagger-doc` 설정 + 각 Route에 JSDoc 주석 추가 | ✅ |

### 완료 기준

- [x] API Routes 구현 완료 (코드 기준) — DB 기동 후 실제 CRUD 동작 확인 필요
- [x] `db/seed.ts` 작성 완료 — `docker compose up -d db && npx prisma migrate dev && npx prisma db seed` 실행 필요
- [x] `.xlsx` 파일 업로드 후 활동 데이터 자동 저장 (코드 완성)
- [x] `/api-docs` 에서 Swagger UI 접근 및 API 명세 확인 (코드 완성)
- [x] `docker compose up` 한 번에 전체 스택 실행 가능 (docker-compose.yml 완성)

### 실제 구현 메모

- **API Routes**: Next.js 16 async params 패턴 (`{ params }: { params: Promise<{ id: string }> }`) 적용
- **Prisma Decimal 변환**: `Number(row.factor)`, `Number(row.quantity)` — JSON 직렬화 대응
- **companies GET**: Activity × EmissionFactor groupBy yearMonth+activityType으로 서버 사이드 GhgEmission 집계
- **lib/api.ts 교체**: 함수 시그니처 불변 유지, 공통 `apiFetch<T>` 헬퍼로 중복 제거
- **db/seed.ts**: `tsx` 실행 (moduleResolution:bundler 환경 대응), 상대경로 import 사용
- **Swagger**: `next-swagger-doc` + `swagger-ui-react`, dynamic import (ssr:false) 적용
- **브랜치**: `feature/phase4-api-db` → `develop` 머지 완료, PR #1 오픈

---

## Phase 5 — 최적화 및 배포 ✅ 완료

> **왜 마지막인가**: 기능이 완성되어야 어떤 부분이 병목인지 실측할 수 있다.
> 너무 이른 최적화는 불필요한 복잡성을 만든다. 기능 검증 후 실제 느린 곳만 개선한다.

**예상 소요 시간**: 1 ~ 1.5시간

### 작업 목록

| # | 작업 | 세부 내용 | 상태 |
|---|---|---|---|
| 5-1 | 렌더링 최적화 | 차트 컴포넌트 `React.memo`, 집계 로직 `useMemo` 적용 | ✅ |
| 5-2 | 반응형 점검 | 모바일 / 태블릿 / 데스크톱 레이아웃 확인 | ✅ |
| 5-3 | 코드 품질 정리 | `any` 타입 제거, lint 오류 0개, 불필요한 console.log 제거 | ✅ |
| 5-4 | README 작성 | 실행 방법, 환경 변수, AI 도구 사용 내역 포함 (과제 필수) | ✅ |
| 5-5 | 최종 점검 | `npm run build` 성공, `npm start` 오류 없음 | ✅ |

### 완료 기준

- [x] `npm run build` 오류 없이 성공
- [x] `tsc --noEmit` 에러 0개
- [x] 모든 화면 모바일(375px) 기준 레이아웃 깨짐 없음
- [x] README — 로컬 실행, Docker 실행, AI 도구 내역 모두 포함
- [x] GitHub 커밋 히스토리 각 Phase별 feature 브랜치 확인 가능

### 실제 구현 메모

- **렌더링 최적화**: EmissionChart, BreakdownChart, TrendChart, KpiCard, ActivityTable 5개 컴포넌트에 `React.memo` 적용
- **반응형**: Sidebar 모바일(md 미만)에서 기본 hidden, 열릴 시 `fixed` overlay + backdrop 처리. `isSidebarOpen` 초기값 `false`로 변경
- **코드 품질**: `app/layout.tsx` 미사용 `Toast` import 제거, `useEmissions.ts` 불필요 deps 제거
- **브랜치**: `feature/phase5` → `develop` → `master` 머지 예정

---

## 전체 일정 요약

| Phase | 내용 | 예상 시간 | 누적 |
|---|---|---|---|
| Phase 1 | 프로젝트 초기 설정 | 1 ~ 1.5h | 1.5h |
| Phase 2 | 공통 모듈/컴포넌트 | 1.5 ~ 2h | 3.5h |
| Phase 3 | 핵심 기능 개발 | 3 ~ 4h | 7.5h |
| Phase 4 | 추가 기능 개발 | 2 ~ 3h | 10.5h |
| Phase 5 | 최적화 및 배포 | 1 ~ 1.5h | **12h** |

> 총 예상 소요: **9 ~ 12시간** (당일 완성 목표 기준)

---

## 미래 확장 (Post-MVP)

PRD 12절 기반 — MVP 완성 후 우선순위에 따라 진행

| 우선순위 | 기능 | 설명 |
|---|---|---|
| 높음 | 탄소세 예측 계산기 | 배출량 × 탄소세 단가 → 예상 비용 자동 계산 |
| 높음 | 월별 감축 목표 설정 | 목표 대비 달성률 Progress Bar 시각화 |
| 중간 | 다중 회사/계열사 비교 | 여러 회사 배출량 나란히 비교 |
| 중간 | 감축 시뮬레이션 | 전기 10% 절감 시 배출량 변화 미리보기 |
| 낮음 | 공급망 Scope 3 전체 추적 | 외부 협력사까지 배출량 통합 관리 |
| 낮음 | 외부 감사 리포트 자동 생성 | PDF 형태 감사용 보고서 출력 |

---

*ROADMAP v1.5 — Phase 5 완료 반영 (2026-05-26)*
