# 전체 서비스 아키텍처

```mermaid
graph TB
  subgraph USER_LAYER["사용자 브라우저"]
    BROWSER["브라우저"]
  end

  subgraph FRONTEND_LAYER["프론트엔드 — Next.js 16 App Router + TypeScript"]
    subgraph PAGES_SG["페이지 라우트"]
      PG_DASH["대시보드 — /"]
      PG_ACT["활동 데이터 — /activities"]
      PG_EMIT["배출량 상세 — /emissions"]
      PG_EF["배출계수 — /emission-factors"]
      PG_DOCS["API 문서 — /api-docs"]
    end

    subgraph STATE_SG["상태 관리 레이어"]
      TQ_NODE["TanStack Query\nstaleTime 30s / retry 1"]
      UI_NODE["useUIStore\n사이드바 · 모달 · Toast"]
      FILTER_NODE["useFilterStore\n기간 · 유형 필터"]
    end

    PCF_NODE["lib/pcf.ts\nCO₂e 클라이언트 계산"]
  end

  subgraph API_LAYER["Next.js API Routes — 백엔드"]
    API_ACT_NODE["activities — CRUD"]
    API_EF_NODE["emission-factors — GET"]
    API_CO_NODE["companies — GET 집계"]
    API_POST_NODE["posts — CRUD"]
    API_IMP_NODE["import — SheetJS Excel 파싱"]
    API_SWG_NODE["swagger — 문서"]
  end

  subgraph DB_LAYER["데이터 레이어"]
    PRISMA_NODE["Prisma ORM v7"]
    PG_NODE["PostgreSQL 15"]
  end

  BROWSER --> PG_DASH & PG_ACT & PG_EMIT & PG_EF & PG_DOCS
  PG_DASH & PG_ACT & PG_EMIT & PG_EF --> TQ_NODE
  TQ_NODE --> PCF_NODE
  TQ_NODE --> API_ACT_NODE & API_EF_NODE & API_CO_NODE & API_POST_NODE
  PG_ACT --> API_IMP_NODE
  API_ACT_NODE & API_EF_NODE & API_CO_NODE & API_POST_NODE & API_IMP_NODE --> PRISMA_NODE
  PRISMA_NODE --> PG_NODE
```
