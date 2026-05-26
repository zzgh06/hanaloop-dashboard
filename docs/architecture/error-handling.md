# 에러 처리 & 재시도 플로우

```mermaid
flowchart TD
  REQ["API 요청 발생\nlib/api.ts — apiFetch"]
  FETCH["fetch 호출\nNext.js API Route"]
  RES_CHECK{"응답 상태 확인\nres.ok"}

  REQ --> FETCH --> RES_CHECK

  RES_CHECK -->|"2xx 성공"| TQ_CACHE["TanStack Query 캐시 저장\nstaleTime 30s"]
  RES_CHECK -->|"오류 응답"| ERR_THROW["Error 발생\nres.text 메시지"]

  TQ_CACHE --> IS_EMPTY{"data.length 확인"}
  IS_EMPTY -->|"0개"| EMPTY_UI["EmptyState 컴포넌트 렌더링"]
  IS_EMPTY -->|"1개 이상"| RENDER["데이터 렌더링"]

  ERR_THROW --> TQ_RETRY{"TanStack Query\nretry: 1 재시도"}
  TQ_RETRY -->|"재시도 가능"| FETCH
  TQ_RETRY -->|"재시도 소진"| IS_ERR["isError: true"]
  IS_ERR --> ERR_UI["ErrorState 컴포넌트\n재시도 버튼 표시"]
  ERR_UI -->|"사용자 클릭"| REQ

  subgraph API_ERR_SG["API Route 내부 에러 처리"]
    RT_TRY["try — Prisma 쿼리 실행"]
    RT_CATCH["catch — 에러 캐치"]
    RT_500["500 응답\nJSON: error 메시지"]
    RT_TRY --> RT_CATCH --> RT_500
  end

  subgraph OPTIMISTIC_SG["Optimistic Update — Post Mutation"]
    OPT_MUTATE["onMutate\n임시 ID로 낙관적 삽입"]
    OPT_ERR["onError\n이전 캐시 상태로 롤백"]
    OPT_TOAST["addToast\n실패 알림 Toast 표시"]
    OPT_SETTLED["onSettled\n쿼리 캐시 무효화 refetch"]
    OPT_MUTATE --> OPT_ERR --> OPT_TOAST --> OPT_SETTLED
  end
```
