# HanaLoop PCF Dashboard

기업의 탄소 배출 활동 데이터를 입력·계산·시각화하는 PCF(Product Carbon Footprint) 관리 대시보드.

> **핵심 계산식**: `CO₂e(kgCO₂e) = 활동량 × 배출계수`

---

## 문서

| 문서 | 위치 | 설명 |
|---|---|---|
| 아키텍처 다이어그램 | [`docs/architecture/index.html`](docs/architecture/index.html) | 서비스 구조·데이터 흐름·컴포넌트 계층·에러 처리 Mermaid 다이어그램 (브라우저에서 열기) |
| 설계 결정 노트 | [`docs/DESIGN_DECISIONS.md`](docs/DESIGN_DECISIONS.md) | 가정·아키텍처 개요·상태 경계·렌더링 최적화·트레이드오프·디자인 의도 |
| 요구사항 명세 | [`docs/PRD.md`](docs/PRD.md) | 제품 요구사항 |
| 아키텍처 설계 | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | 기술 아키텍처 상세 |
| 디자인 시스템 | [`docs/DESIGN.md`](docs/DESIGN.md) | Tailwind 클래스 레퍼런스·색상 가이드 |
| 로드맵 | [`docs/ROADMAP.md`](docs/ROADMAP.md) | Phase별 개발 계획 및 완료 현황 |

---

## 주요 기능

- **대시보드**: 총 배출량 KPI, 월별 배출량 추이, 유형별 비중, 트렌드 차트
- **활동 데이터 관리**: 배출 활동 CRUD, Excel 임포트, 메모(Post) 기능
- **배출량 분석**: 기간·유형·회사 필터 기반 상세 조회
- **배출계수 조회**: 버전 이력 포함 읽기 전용 테이블
- **API 문서**: `/api-docs` Swagger UI

---

## 기술 스택

| 분류 | 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router) + TypeScript strict mode |
| 스타일 | Tailwind CSS |
| 데이터베이스 | PostgreSQL 15 + Prisma ORM |
| 상태 관리 | TanStack Query (서버 상태) + Zustand (UI 상태) |
| 차트 | Recharts |
| Excel 파싱 | SheetJS |
| 테스트 | Vitest |

---

## 로컬 실행 방법

### 사전 요구사항

- Node.js 20+
- PostgreSQL 15+ (또는 Docker)

### 1. 저장소 클론 및 의존성 설치

```bash
git clone <repository-url>
cd hanaloop-dashboard
npm install
```

### 2. PostgreSQL 설치 및 설정

**Homebrew 사용 시 (macOS):**

```bash
brew install postgresql@15
brew services start postgresql@15

# postgres 롤 및 DB 생성 (최초 1회)
psql -U $(whoami) postgres -c "CREATE ROLE postgres WITH SUPERUSER LOGIN PASSWORD 'password';"
psql -U postgres -c "CREATE DATABASE hanaloop;"
```

> `psql` 명령어를 찾지 못하는 경우: `export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"` 를 셸 설정에 추가하세요.

### 3. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성합니다.

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/hanaloop"
```

### 4. DB 마이그레이션 및 시드 데이터 투입

```bash
# 마이그레이션 실행
npx prisma migrate dev

# 시드 데이터 투입 (배출계수 4종 + 샘플 활동 데이터)
npx tsx db/seed.ts
```

### 5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속.

---

## Docker 실행 방법

Docker와 Docker Compose가 설치된 환경에서 아래 명령 한 줄로 전체 스택(Next.js + PostgreSQL)을 실행합니다.

```bash
docker compose up
```

| 서비스 | 포트 | 설명 |
|---|---|---|
| app | 3000 | Next.js 애플리케이션 |
| db | 5432 | PostgreSQL 15 |

> **최초 실행 시**: 컨테이너 실행 후 마이그레이션과 시드를 별도로 적용해야 합니다.
>
> ```bash
> docker compose exec app npx prisma migrate dev
> docker compose exec app npx tsx db/seed.ts
> ```

---

## 환경 변수

| 변수명 | 설명 | 예시 |
|---|---|---|
| `DATABASE_URL` | PostgreSQL 연결 문자열 | `postgresql://user:pass@host:5432/db` |

---

## 개발 명령어

```bash
npm run dev          # 개발 서버 실행
npm run build        # 프로덕션 빌드
npm start            # 프로덕션 서버 실행
npm run lint         # ESLint 실행
npx tsc --noEmit     # TypeScript 타입 체크
npm test             # Vitest 테스트 실행
npx prisma migrate dev   # DB 마이그레이션
npx tsx db/seed.ts       # 시드 데이터 투입
npx prisma studio    # Prisma DB GUI
```

---

## 브랜치 구조

각 Phase는 독립 feature 브랜치에서 개발 후 `develop → master` 순서로 머지합니다.

```
master
└── develop
    ├── feature/setup-project          (Phase 1 — 프로젝트 초기 설정)
    ├── feature/phase2-common-modules  (Phase 2 — 공통 모듈/컴포넌트)
    ├── feature/phase3-core-features   (Phase 3 — 핵심 기능 개발)
    ├── feature/phase4-api-db          (Phase 4 — API Routes + DB 연결)
    └── feature/phase5                 (Phase 5 — 최적화 및 배포)
```

---

## AI 도구 사용 내역

본 프로젝트는 **Claude Code** (claude.ai/code)를 활용하여 개발되었습니다.

### 사용 도구

| 도구 | 모델 |
|---|---|
| Claude Code | claude-sonnet-4-6 |

### Phase별 활용 내역

| Phase | 활용 내용 |
|---|---|
| Phase 1 | 프로젝트 초기 설정, Prisma 스키마 설계, 타입 정의, Docker Compose 구성 |
| Phase 2 | 가짜 API stub 설계, Zustand 스토어 구조 설계, 공통 UI 컴포넌트 생성, PCF 계산 로직 구현 |
| Phase 3 | 대시보드 KPI·차트 컴포넌트, 활동 데이터 CRUD, Optimistic Update 패턴 구현 |
| Phase 4 | Next.js API Routes 구현, Prisma DB 연결, Excel 임포트, Swagger 문서화 |
| Phase 5 | 렌더링 최적화(React.memo), 반응형 레이아웃, 코드 품질 정리 |

### 협업 방식

- 아키텍처 결정 및 기술 선택은 개발자가 주도하고, Claude Code가 구현을 보조
- Phase별 계획 수립 → 태스크 분리 → 코드 생성 → 검증의 반복 사이클 적용
- 생성된 코드는 개발자가 검토 후 승인하는 방식으로 진행
