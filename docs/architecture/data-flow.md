# 데이터 흐름 & 상태 관리

```mermaid
flowchart LR
  subgraph COMP_SG["컴포넌트 레이어"]
    DASH_COMP["DashboardPage"]
    ACT_COMP["ActivitiesPage"]
    EMIT_COMP["EmissionsPage"]
    EF_COMP["EmissionFactorsPage"]
  end

  subgraph HOOKS_SG["커스텀 훅"]
    H_ACT["useActivities"]
    H_EMIT["useEmissions"]
    H_DASH["useDashboard"]
    H_EF["useEmissionFactors"]
    H_CO["useCompanies"]
    H_POST["usePosts"]
  end

  subgraph ZUSTAND_SG["전역 상태 — Zustand"]
    UI_NODE["useUIStore\n사이드바 · 모달 · Toast"]
    FILTER_NODE["useFilterStore\n유형 · 기간"]
  end

  subgraph QUERY_SG["서버 상태 — TanStack Query"]
    Q_ACT["activities\nstaleTime 30s"]
    Q_EF["emission-factors\nstaleTime 30s"]
    Q_CO["companies\nstaleTime 30s"]
    Q_POST["posts\nstaleTime 30s"]
  end

  PCF_NODE["lib/pcf.ts\nCO₂e 계산\naggregateByMonth\naggregateByType"]

  subgraph API_SG["lib/api.ts — apiFetch 헬퍼"]
    F_ACT["fetchActivities"]
    F_EF["fetchEmissionFactors"]
    F_CO["fetchCompanies"]
    F_POST["fetchPosts"]
  end

  subgraph ROUTES_SG["Next.js API Routes"]
    RT_ACT["api/activities"]
    RT_EF["api/emission-factors"]
    RT_CO["api/companies"]
    RT_POST["api/posts"]
  end

  DB_NODE["PostgreSQL 15\nPrisma ORM v7"]

  DASH_COMP --> H_DASH & H_EMIT
  ACT_COMP --> H_ACT
  EMIT_COMP --> H_EMIT
  EF_COMP --> H_EF
  ACT_COMP --> UI_NODE
  EMIT_COMP --> FILTER_NODE

  H_DASH --> H_ACT & PCF_NODE
  H_EMIT --> H_ACT & FILTER_NODE
  H_ACT --> Q_ACT & H_EF & PCF_NODE
  H_EF --> Q_EF
  H_CO --> Q_CO
  H_POST --> Q_POST

  Q_ACT --> F_ACT
  Q_EF --> F_EF
  Q_CO --> F_CO
  Q_POST --> F_POST

  F_ACT --> RT_ACT
  F_EF --> RT_EF
  F_CO --> RT_CO
  F_POST --> RT_POST

  RT_ACT & RT_EF & RT_CO & RT_POST --> DB_NODE
```
