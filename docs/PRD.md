# PRD — PCF 탄소 배출 대시보드

> **문서 버전**: v2.0
> **작성일**: 2025-05
> **작성자**: HanaLoop 지원자
> **상태**: 확정 (Final)

> 관련 문서:
> - [DESIGN.md](./DESIGN.md) — 디자인 시스템 (UI 스킬 가이드 포함)
> - [ARCHITECTURE.md](./ARCHITECTURE.md) — 상태관리, 렌더링 최적화, API 패턴
> - [DEVELOPMENT.md](./DEVELOPMENT.md) — 구현 단계, 브랜치 전략, 코드 품질 가이드

---

## 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [배경 및 목적](#2-배경-및-목적)
3. [사용자 시나리오](#3-사용자-시나리오)
4. [핵심 기능 목록](#4-핵심-기능-목록)
5. [기술 스택](#5-기술-스택)
6. [화면 구성](#6-화면-구성)
7. [상세 기능 명세](#7-상세-기능-명세)
8. [DB 스키마 & 데이터 모델](#8-db-스키마--데이터-모델)
9. [제약사항 & 가정](#9-제약사항--가정)
10. [MVP 범위](#10-mvp-범위)
11. [과제 모호성 질문 & 가정](#11-과제-모호성-질문--가정)
12. [미래 확장 아이디어](#12-미래-확장-아이디어)

---

## 1. 프로젝트 개요

| 항목 | 내용 |
|---|---|
| **프로젝트명** | HanaLoop PCF Dashboard |
| **한 줄 설명** | 기업의 탄소 배출 활동 데이터를 입력·계산·시각화하는 PCF 관리 대시보드 |
| **유형** | 웹 애플리케이션 (SaaS 내부 툴) |
| **난이도** | 중급 |
| **목표 기간** | 1일 (당일 완성 목표) |
| **제출 형태** | GitHub Public 저장소 + 실행 영상 + README |

---

## 2. 배경 및 목적

### 배경

기후 변화 대응과 탄소 규제 강화로 인해 기업은 자사의 제품별 탄소 발자국(PCF)을 정확히 측정하고 관리해야 하는 필요성이 높아지고 있다. 현재 많은 기업이 엑셀로 탄소 데이터를 수기 관리하고 있어 계산 오류, 버전 관리 부재, 시각화 부재 등의 문제가 있다.

### 목적

- 원소재·전기·운송 등 활동 데이터를 구조적으로 입력·저장한다.
- 배출계수를 기반으로 PCF를 자동 계산한다.
- 경영자와 실무자가 탄소 현황을 직관적으로 파악할 수 있는 시각화를 제공한다.

### 도메인 개념 정리

| 용어 | 설명 |
|---|---|
| **PCF** | Product Carbon Footprint — 제품 단위 탄소 발자국 |
| **GHG** | Greenhouse Gas — 온실가스 |
| **Scope 1** | 직접 배출 (자체 연료 연소 등) |
| **Scope 2** | 간접 배출 — 전기 해당 (구매 전력) |
| **Scope 3** | 기타 간접 배출 — 원소재, 운송 해당 |
| **배출계수** | 활동 단위당 CO2 환산 배출량 (kgCO2e/단위) |
| **kgCO2e** | CO2 환산 킬로그램 — 온실가스 통합 단위 |

---

## 3. 사용자 시나리오

### 페르소나 1 — 실무 담당자

| 항목 | 내용 |
|---|---|
| **누가** | 탄소 관리 담당 실무자 |
| **언제** | 매월 말 활동 데이터 정리 시, 수시로 데이터 수정 시 |
| **왜** | 수기 엑셀 계산의 오류를 줄이고 히스토리를 관리하기 위해 |
| **핵심 시나리오** | 활동 데이터 입력 → 자동 PCF 계산 확인 → 엑셀 파일 임포트 |

### 페르소나 2 — 경영자 / 관리자

| 항목 | 내용 |
|---|---|
| **누가** | C-level 경영진, 부서 관리자 |
| **언제** | 경영진 보고 전, 탄소세 계획 수립 시, 분기별 리뷰 시 |
| **왜** | 복잡한 데이터를 요약해서 빠른 의사결정을 하기 위해 |
| **핵심 시나리오** | 대시보드 진입 → KPI 카드 확인 → 월별/유형별 차트 분석 |

---

## 4. 핵심 기능 목록

### 필수 기능 (Must Have)

| # | 기능 | 설명 |
|---|---|---|
| F-01 | PCF 계산 및 시각화 | 활동량 x 배출계수 자동 계산, 차트로 표시 |
| F-02 | 활동 데이터 입력 | 전기·원소재·운송 데이터 CRUD |
| F-03 | 입력 유효성 검사 | 오류 입력 시 에러 메시지 표시 |
| F-04 | 로딩 / 에러 상태 처리 | 네트워크 지연 및 실패 상황 대응 |
| F-05 | 배출계수 관리 | 배출계수 DB 저장 + 버전 이력 추적 (읽기 전용 UI) |
| F-06 | 월별·유형별 집계 | 기간 필터 + 활동 유형 필터 (클라이언트 계산) |
| F-07 | Post 기능 | 회사+월 연결 메모/노트 CRUD (Optimistic Update + 롤백) |

### 보너스 기능 (모두 구현 예정)

| # | 기능 | 설명 |
|---|---|---|
| F-08 | Excel 임포트 | .xlsx 파일 업로드 → DB 자동 저장 |
| F-09 | Docker Compose | 명령어 하나로 전체 환경 실행 |
| F-10 | OpenAPI / Swagger | API 명세 자동 문서화 |

---

## 5. 기술 스택

| 분류 | 기술 | 선정 이유 |
|---|---|---|
| **Framework** | Next.js 14+ (App Router) | 과제 필수 요건, SSR + API Routes |
| **Language** | TypeScript | 타입 안전성, 도메인 모델 명확화 |
| **Styling** | Tailwind CSS | 빠른 UI 개발, 디자인 시스템 구성 용이 |
| **DB** | PostgreSQL | 관계형 데이터, 배출계수 버전 관리 적합 |
| **ORM** | Prisma | 레퍼런스 풍부, 문서 좋음, 팀 친화적 |
| **차트** | Recharts | React 친화적, 래퍼 불필요, 경량 |
| **데이터 패칭** | TanStack Query | 로딩/에러/캐싱 자동 관리, Optimistic Update |
| **상태 관리** | Zustand | 경량, 보일러플레이트 최소 |
| **Excel 파싱** | SheetJS (xlsx) | 브라우저·Node 모두 지원 |
| **컨테이너** | Docker + Docker Compose | 즉시 실행 환경 제공 |
| **API 문서** | next-swagger-doc | OpenAPI 자동 생성 |

> MUI, Ant Design 등 대형 컴포넌트 라이브러리는 과제 조건상 사용 금지

---

## 6. 화면 구성

### 6-1. 사이드바 네비게이션

```
[HanaLoop]
-----------
대시보드       /
활동 데이터    /activities
배출량 상세    /emissions
배출계수       /emission-factors
```

### 6-2. 대시보드 메인 (/)

대상: 경영자 — 한눈에 전체 현황 파악

```
[ 총 배출량 ]  [ 최대 배출 유형 ]  [ 이번 달 배출량 ]  [ 누적 연간 ]
1,234 kgCO2e   원소재 68%         234 kgCO2e        8,432 kgCO2e
↑ 12% 전월                        ↓ 5% 전월

[ 월별 배출량 추이 — Stacked Bar Chart (전기 / 원소재 / 운송) ]

[ 유형별 비중 — Donut Chart ]  [ 월별 트렌드 — Line Chart ]
```

### 6-3. 활동 데이터 입력 (/activities)

대상: 실무자 — 데이터 입력 + 조회

```
[ Excel 임포트 ]                          [ + 데이터 추가 ]
날짜    | 유형   | 설명      | 량   | 단위  | CO2e  | 메모
2025-01 | 전기   | 한국전력  | 110  | kWh   | 50.2  |  📝
2025-01 | 원소재 | 플라스틱1 | 230  | kg    | 529   |
2025-01 | 운송   | 트럭      | 41   | ton-km| 143.5 |
```

### 6-4. 배출량 상세 (/emissions)

대상: 실무자 + 경영자 — 월별/유형별 드릴다운

```
기간 필터: [ 2025-01 ~ 2025-08 ]   유형: [ 전체 ]   회사: [ 전체 ]
[ 월별 상세 테이블 + 월별 배출량 Bar Chart ]
```

### 6-5. 배출계수 관리 (/emission-factors)

대상: 실무자 — 배출계수 버전 조회 (읽기 전용)

```
항목           | 계수  | 단위          | 버전 | 유효일
전기(한국전력) | 0.456 | kgCO2e/kWh   | v1   | 2025-01
플라스틱 1     | 2.3   | kgCO2e/kg    | v1   | 2025-01
플라스틱 2     | 3.2   | kgCO2e/kg    | v1   | 2025-01
운송(트럭)     | 3.5   | kgCO2e/ton-km| v1   | 2025-01
```

---

## 7. 상세 기능 명세

### F-01. PCF 계산

| 항목 | 내용 |
|---|---|
| **계산 공식** | CO2e = 활동량(quantity) x 배출계수(factor) |
| **계산 위치** | 클라이언트 사이드 (lib/pcf.ts) |
| **집계 방식** | 월별 합계, 유형별 합계, 누적 연간 합계 |
| **단위** | kgCO2e |

계산 예시:
- 전기: 110 kWh x 0.456 = 50.16 kgCO2e
- 원소재: 230 kg x 2.3 = 529 kgCO2e
- 운송: 41 ton-km x 3.5 = 143.5 kgCO2e

### F-02. 활동 데이터 API

| 작업 | API | 설명 |
|---|---|---|
| 목록 조회 | GET /api/activities | 전체 목록, 필터 파라미터 지원 |
| 단건 조회 | GET /api/activities/:id | ID 기반 단건 |
| 생성 | POST /api/activities | 새 활동 데이터 저장 |
| 수정 | PUT /api/activities/:id | 기존 데이터 수정 |
| 삭제 | DELETE /api/activities/:id | 단건 삭제 |
| 배출계수 조회 | GET /api/emission-factors | 읽기 전용 |
| 회사 조회 | GET /api/companies | 회사 + 배출량 목록 |
| 게시물 조회 | GET /api/posts | 회사+월 연결 게시물 |
| 게시물 저장 | POST /api/posts | 생성/수정 (15% 실패 + 롤백) |
| Excel 임포트 | POST /api/import | xlsx 파일 파싱 후 DB 저장 |

### F-03. 입력 유효성 검사

| 필드 | 규칙 | 에러 메시지 |
|---|---|---|
| 날짜 | 필수, 유효한 날짜 형식 | "날짜를 입력해 주세요" |
| 활동 유형 | 필수, Enum 값 | "활동 유형을 선택해 주세요" |
| 설명 | 필수, 최대 100자 | "설명을 입력해 주세요" |
| 량(quantity) | 필수, 양수 숫자 | "0보다 큰 숫자를 입력해 주세요" |
| 단위 | 유형에 따라 자동 설정 | — |

### F-04. 로딩 / 에러 상태

| 상태 | 처리 방식 |
|---|---|
| 로딩 중 | 스켈레톤 UI 표시 |
| API 에러 | 에러 메시지 + 재시도 버튼 |
| 저장 실패 | 토스트 알림 + 롤백 |
| 네트워크 지연 | 200~800ms 시뮬레이션 (lib/api.ts) |
| 빈 데이터 | Empty State UI 표시 |

### F-05. 배출계수 버전 관리

- 배출계수 변경 시 기존 버전은 valid_to 날짜로 종료 처리
- 새 버전은 valid_from 날짜로 신규 생성
- UI는 읽기 전용 — 수정은 DB 레벨에서만 가능

### F-07. Post 기능

| 항목 | 내용 |
|---|---|
| **연결 방식** | Company.id + yearMonth로 연결 |
| **UI 위치** | 활동 데이터 행 클릭 시 메모/노트 패널 |
| **실패 처리** | 15% 확률 실패 → Optimistic Update + 롤백 |

---

## 8. DB 스키마 & 데이터 모델

### ERD

```
activity_types --< emission_factors
activity_types --< activities
```

> pcf_results 테이블 제외 — PCF 계산은 클라이언트에서 처리

### 테이블 정의

```sql
CREATE TABLE activity_types (
  id     SERIAL PRIMARY KEY,
  name   VARCHAR(50) NOT NULL,
  label  VARCHAR(50) NOT NULL
);

CREATE TABLE emission_factors (
  id               SERIAL PRIMARY KEY,
  activity_type_id INT REFERENCES activity_types(id),
  description      VARCHAR(100),
  factor           DECIMAL(10, 6) NOT NULL,
  unit             VARCHAR(50) NOT NULL,
  version          INT NOT NULL DEFAULT 1,
  valid_from       DATE NOT NULL,
  valid_to         DATE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE activities (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date             DATE NOT NULL,
  activity_type_id INT REFERENCES activity_types(id),
  description      VARCHAR(100),
  quantity         DECIMAL(12, 4) NOT NULL,
  unit             VARCHAR(20) NOT NULL,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);
```

### 시드 데이터 — 배출계수

| 항목 | 계수 | 단위 | GHG Scope |
|---|---|---|---|
| 전기 (한국전력) | 0.456 | kgCO2e / kWh | Scope 2 |
| 원소재 플라스틱 1 | 2.3 | kgCO2e / kg | Scope 3 |
| 원소재 플라스틱 2 | 3.2 | kgCO2e / kg | Scope 3 |
| 운송 (트럭) | 3.5 | kgCO2e / ton-km | Scope 3 |

### TypeScript 타입 정의

```typescript
// 과제 원본 타입
export type Company = {
  id: string;
  name: string;
  country: string;
  emissions: GhgEmission[];
};

export type GhgEmission = {
  yearMonth: string;
  source: string;     // electricity | material | transport
  emissions: number;  // kgCO2e
};

export type Post = {
  id: string;
  title: string;
  resourceUid: string; // Company.id
  dateTime: string;
  content: string;
};

// 확장 타입
export type ActivityType = 'electricity' | 'material' | 'transport';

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
  validTo: string | null;
};

export type ActivityWithCO2e = Activity & {
  co2e: number;
  factor: number;
};
```

---

## 9. 제약사항 & 가정

### 제약사항

- MUI, Ant Design 등 대형 컴포넌트 라이브러리 사용 금지
- yarn start로 오류 없이 실행되어야 함
- GitHub Public 저장소 + 커밋 히스토리 필수
- README에 AI 도구 사용 내역 기록 필수

### 가정 (Assumptions)

- 단일 제품(CT-045 컴퓨터 화면)에 대한 데이터만 다룬다
- 다중 사용자 인증(Auth)은 MVP 범위에서 제외한다
- 배출계수 UI 수정은 제외, 읽기 전용으로 제공한다
- GHG Scope 분류: 전기 → Scope 2, 원소재/운송 → Scope 3
- PCF 계산은 클라이언트에서 처리, DB는 원본 데이터만 저장한다
- 시간대(timezone)는 KST 기준으로 고정한다

---

## 10. MVP 범위

### 필수 기능 — 모두 구현

- [x] 대시보드 KPI 카드 4개 (총배출량 / 최대배출유형 / 이번달 / 누적연간)
- [x] 차트 3종 (Stacked Bar / Donut Pie / Line)
- [x] 활동 데이터 목록 조회 + CO2e 표시
- [x] 활동 데이터 입력 폼 + 유효성 검사
- [x] PCF 자동 계산 (클라이언트)
- [x] 배출계수 DB 관리 + 버전 이력 (읽기 전용 UI)
- [x] Post 기능 (메모/노트 + Optimistic Update + 롤백)
- [x] 로딩 / 에러 / Empty 상태 처리
- [x] 가짜 API stub (지연 + 실패 시뮬레이션)

### 보너스 기능 — 모두 구현 예정

- [x] Excel 임포트 (SheetJS)
- [x] Docker Compose (Next.js + PostgreSQL)
- [x] OpenAPI / Swagger (next-swagger-doc)

### 제외 항목

- [ ] 사용자 인증 / 권한 관리
- [ ] 배출계수 UI 수정 기능
- [ ] 다중 제품 관리

---

## 11. 과제 모호성 질문 & 가정 (창의성 25%)

| # | 모호한 부분 | 결정 및 가정 |
|---|---|---|
| Q1 | GhgEmission.emissions는 tCO2(톤) 기준인데 배출계수는 kgCO2e 기준 | kgCO2e로 통일 — 1t = 1,000kg 변환 적용 |
| Q2 | GhgEmission.source 필드가 gasoline, lpg 등으로 나와있지만 실제 데이터는 다름 | 과제 데이터 기준으로 재정의 — electricity, material, transport |
| Q3 | Post가 회사+월에 연결되는데 어느 화면에 표시할지 불명확 | 활동 데이터 상세 화면에 메모/노트 형태로 표시 |
| Q4 | Company.country 국가 코드를 어떤 방식으로 시각화할지 불명확 | 회사 목록에 국가 배지(Badge)로 표시 |

---

## 12. 미래 확장 아이디어 (창의성 25%)

### 단기 확장

| 아이디어 | 설명 |
|---|---|
| **탄소세 예측 계산기** | 배출량 × 탄소세 단가로 예상 비용 자동 계산 |
| **목표 배출량 설정** | 월별 감축 목표 설정 후 달성률을 Progress Bar로 시각화 |

### 중장기 확장

| 아이디어 | 설명 |
|---|---|
| 다중 회사/계열사 비교 | 여러 회사 배출량 나란히 비교 |
| 감축 시뮬레이션 | 전기 사용량 10% 줄이면 배출량이 얼마나 줄어드는가 |
| 공급망 Scope 3 전체 추적 | 외부 협력사까지 배출량 통합 관리 |
| 외부 감사 리포트 자동 생성 | PDF 형태로 감사용 보고서 출력 |

---

*PRD v2.0 — 핵심 내용 중심으로 재구성, 상세 내용은 ARCHITECTURE.md / DEVELOPMENT.md 분리*