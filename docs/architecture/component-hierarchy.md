# 컴포넌트 계층 & 모듈 구조

```mermaid
graph LR
  subgraph ROOT_SG["앱 루트 — app/layout.tsx"]
    LAYOUT["RootLayout"]
    PROVIDERS["Providers\nQueryClientProvider"]
    SIDEBAR_C["Sidebar"]
    HEADER_C["Header"]
    MAIN_C["main"]
    TOAST_W["ToastWrapper"]
  end

  subgraph DASH_SG["대시보드 — app/page.tsx"]
    DASH_PAGE["DashboardPage"]
    KPI["KpiCard x4"]
    E_CHART["EmissionChart"]
    B_CHART["BreakdownChart"]
    T_CHART["TrendChart"]
  end

  subgraph ACT_SG["활동 데이터 — app/activities/page.tsx"]
    ACT_PAGE["ActivitiesPage"]
    ACT_TABLE["ActivityTable"]
    ACT_FORM["ActivityForm\nReact Hook Form + Zod"]
    IMPORT_BTN["ImportButton"]
    NOTE["NotePanel"]
  end

  subgraph EMIT_SG["배출량 — app/emissions/page.tsx"]
    EMIT_PAGE["EmissionsPage"]
    EMIT_CHART["EmissionChart"]
    DETAIL_TABLE["EmissionDetailTable"]
  end

  subgraph EF_SG["배출계수 — app/emission-factors/page.tsx"]
    EF_PAGE["EmissionFactorsPage"]
  end

  subgraph UI_SG["공통 UI — components/ui"]
    BTN["Button"]
    INP["Input"]
    SEL["Select"]
    BADGE["Badge"]
    SKEL["Skeleton"]
    ERR["ErrorState"]
    EMPTY["EmptyState"]
    TOAST_C["Toast"]
  end

  subgraph HOOKS_SG["커스텀 훅 — hooks/"]
    HU_ACT["useActivities"]
    HU_DASH["useDashboard"]
    HU_EMIT["useEmissions"]
    HU_EF["useEmissionFactors"]
    HU_POST["usePosts"]
    HU_CO["useCompanies"]
  end

  LAYOUT --> PROVIDERS & SIDEBAR_C & HEADER_C & MAIN_C & TOAST_W
  MAIN_C --> DASH_PAGE & ACT_PAGE & EMIT_PAGE & EF_PAGE

  DASH_PAGE --> KPI & E_CHART & B_CHART & T_CHART
  DASH_PAGE -.-> HU_DASH & HU_EMIT

  ACT_PAGE --> ACT_TABLE & ACT_FORM & IMPORT_BTN & NOTE
  ACT_PAGE -.-> HU_ACT

  EMIT_PAGE --> EMIT_CHART & DETAIL_TABLE
  EMIT_PAGE -.-> HU_EMIT

  EF_PAGE -.-> HU_EF
  NOTE -.-> HU_POST

  ACT_TABLE --> BTN & BADGE
  ACT_FORM --> INP & SEL & BTN
  DASH_PAGE --> ERR
  ACT_PAGE --> ERR
  EMIT_PAGE --> ERR
  TOAST_W --> TOAST_C
```
