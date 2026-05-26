# HanaLoop Design System
## PCF 탄소 배출 대시보드 — 디자인 가이드

> Spotify 디자인 시스템의 다크테마 철학을 기반으로,
> 데이터 대시보드의 **가독성과 정보 밀도**에 맞게 재해석한 디자인 시스템입니다.

---

## 목차

1. [디자인 철학](#1-디자인-철학)
2. [Spotify vs HanaLoop 비교](#2-spotify-vs-hanaloop-비교)
3. [컬러 팔레트](#3-컬러-팔레트)
4. [타이포그래피](#4-타이포그래피)
5. [컴포넌트 스타일](#5-컴포넌트-스타일)
6. [레이아웃 원칙](#6-레이아웃-원칙)
7. [차트 디자인 가이드](#7-차트-디자인-가이드)
8. [Depth & Elevation](#8-depth--elevation)
9. [Do's and Don'ts](#9-dos-and-donts)
10. [Tailwind 클래스 레퍼런스](#10-tailwind-클래스-레퍼런스)

---

## 1. 디자인 철학

### 핵심 원칙: "Data-First Darkness"

Spotify가 음악 콘텐츠를 돋보이게 하기 위해 UI를 어둠 속에 숨기듯,
HanaLoop는 **탄소 데이터와 차트**가 돋보이도록 UI를 배경으로 물러나게 한다.

> "차트와 수치가 빛나고, UI는 그것을 담는 그릇이 된다."

### 3가지 핵심 가치

| 가치 | 설명 |
|---|---|
| **가독성 (Readability)** | 복잡한 탄소 데이터를 한눈에 읽을 수 있어야 한다 |
| **신뢰감 (Trustworthiness)** | 환경 데이터를 다루는 플랫폼답게 진지하고 전문적인 톤 |
| **친환경 정체성 (Green Identity)** | 브랜드 컬러로 탄소 감축의 방향성을 시각적으로 표현 |

### Spotify와의 차이점

Spotify는 **콘텐츠(앨범 아트)** 가 색상의 원천이지만,
HanaLoop는 **차트와 데이터 유형** 이 색상의 원천이다.
UI 자체는 무채색을 유지하되, 차트 색상이 데이터를 구분하는 핵심 역할을 한다.

---

## 2. Spotify vs HanaLoop 비교

| 항목 | Spotify | HanaLoop |
|---|---|---|
| **배경** | `#121212` 완전 블랙 | `#0f1117` 약간 더 따뜻한 다크 |
| **액센트 컬러** | Spotify Green (단일) | HanaLoop Green + 데이터 컬러 3종 |
| **버튼 형태** | 풀 필(Pill) 위주 | 약간 둥근 사각형 (radius 8px) |
| **타이포그래피** | 압축적, 음악 앱용 | 넓은 줄간격, 데이터 가독성 우선 |
| **정보 밀도** | 고밀도 (플레이리스트) | 중밀도 (KPI + 차트 + 테이블) |
| **색상 원천** | 앨범 아트 | 차트 데이터 유형별 컬러 |
| **섀도우** | 매우 강함 (음악 앱 몰입감) | 중간 (데이터 구분용) |

---

## 3. 컬러 팔레트

### 3-1. 배경 (Background)

```
#0f1117  — Page Background   (가장 깊은 레이어)
#161b27  — Surface           (카드, 사이드바)
#1e2433  — Elevated Surface  (호버, 활성 카드)
#252d3d  — Border Surface    (구분선, 입력 필드)
```

> Spotify의 순수 블랙(`#121212`)보다 약간 블루-그레이 톤을 가미해
> 데이터 대시보드의 **전문적이고 차분한 분위기**를 연출한다.

### 3-2. 브랜드 & 액센트 (Brand)

```
#22c55e  — HanaLoop Green    (Primary CTA, 활성 상태, 긍정 지표)
#16a34a  — Green Dark        (호버 상태, 강조)
#4ade80  — Green Light       (배지, 태그, 보조 강조)
#dcfce7  — Green Pale        (배경 틴트 — 다크모드에서 거의 미사용)
```

### 3-3. 데이터 컬러 (Chart Colors)

> 차트에서 활동 유형을 구분하는 핵심 컬러.
> UI 컴포넌트에는 사용하지 않는다.

```
#f59e0b  — Amber   → 전기 (Electricity)   — 에너지, 빛의 이미지
#6366f1  — Indigo  → 원소재 (Material)    — 물질, 무게감의 이미지
#0ea5e9  — Sky     → 운송 (Transport)     — 이동, 흐름의 이미지
```

### 3-4. 텍스트 (Text)

```
#f8fafc  — Text Primary      (제목, 주요 수치)
#94a3b8  — Text Secondary    (설명, 라벨, 비활성)
#64748b  — Text Muted        (힌트, 플레이스홀더)
#1e2433  — Text Inverse      (라이트 배경 위 텍스트)
```

### 3-5. 시맨틱 컬러 (Semantic)

```
#22c55e  — Success / Positive  (배출량 감소 ↓)
#ef4444  — Danger / Negative   (배출량 증가 ↑, 에러)
#f59e0b  — Warning             (주의, 임계값 근접)
#3b82f6  — Info                (안내, 정보)
```

### 3-6. KPI 카드 증감 표시

```
배출량 감소 (좋음): #22c55e  ↓ 5%
배출량 증가 (나쁨): #ef4444  ↑ 12%
변화 없음:          #94a3b8  — 0%
```

---

## 4. 타이포그래피

### 폰트 패밀리

```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

> Spotify의 SpotifyMixUI 대신 **Inter**를 사용한다.
> Inter는 데이터 대시보드에 최적화된 숫자 가독성과 넓은 언어 지원을 제공한다.

### 타이포그래피 스케일

| 역할 | 크기 | 굵기 | 줄간격 | 용도 |
|---|---|---|---|---|
| **Display** | 36px / 2.25rem | 700 | 1.2 | 페이지 없음 (미사용) |
| **Heading 1** | 24px / 1.5rem | 700 | 1.3 | 페이지 제목 |
| **Heading 2** | 20px / 1.25rem | 600 | 1.4 | 섹션 제목 |
| **Heading 3** | 16px / 1rem | 600 | 1.5 | 카드 제목 |
| **KPI Number** | 32px / 2rem | 700 | 1.0 | KPI 카드 수치 |
| **KPI Unit** | 14px / 0.875rem | 400 | 1.0 | kgCO₂e 단위 |
| **Body** | 14px / 0.875rem | 400 | 1.6 | 본문, 설명 |
| **Body Bold** | 14px / 0.875rem | 600 | 1.6 | 강조 본문 |
| **Caption** | 12px / 0.75rem | 400 | 1.5 | 테이블 셀, 메타 |
| **Badge** | 11px / 0.69rem | 600 | 1.0 | 배지, 태그 |

### Spotify와의 차이점

- Spotify는 **압축적** 타이포 (음악 앱 밀도) → HanaLoop는 **줄간격 넓게** (데이터 가독성)
- Spotify는 버튼에 **대문자 + 넓은 자간** → HanaLoop는 **일반 케이스** (대시보드 전문성)
- KPI 수치는 **32px bold** 로 크게 — 경영자가 멀리서도 읽을 수 있도록

---

## 5. 컴포넌트 스타일

### 5-1. 버튼

**Primary Button**
```css
background: #22c55e;
color: #0f1117;
padding: 8px 16px;
border-radius: 8px;        /* Spotify pill과 달리 약간 둥근 사각형 */
font-size: 14px;
font-weight: 600;
```

**Secondary Button**
```css
background: transparent;
color: #f8fafc;
border: 1px solid #252d3d;
padding: 8px 16px;
border-radius: 8px;
```

**Danger Button**
```css
background: #ef4444;
color: #ffffff;
padding: 8px 16px;
border-radius: 8px;
```

> Spotify의 풀 필(9999px) 대신 **8px radius**를 사용한다.
> 대시보드는 음악 앱보다 더 많은 버튼이 테이블/폼에 붙어있어
> 사각형에 가까운 형태가 정보 밀도와 정렬에 더 유리하다.

### 5-2. KPI 카드

```css
background: #161b27;
border: 1px solid #252d3d;
border-radius: 12px;
padding: 24px;
box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
```

구조:
```
┌─────────────────────────────┐
│  🔴 총 배출량                │  ← 아이콘 + 라벨 (12px, #94a3b8)
│                             │
│  1,234                      │  ← 수치 (32px, #f8fafc, bold)
│  kgCO₂e                     │  ← 단위 (14px, #94a3b8)
│                             │
│  ↑ 12% 전월 대비             │  ← 증감 (12px, #ef4444 or #22c55e)
└─────────────────────────────┘
```

### 5-3. 데이터 테이블

```css
/* 테이블 컨테이너 */
background: #161b27;
border: 1px solid #252d3d;
border-radius: 12px;
overflow: hidden;

/* 헤더 행 */
background: #1e2433;
color: #94a3b8;
font-size: 12px;
font-weight: 600;
text-transform: uppercase;
letter-spacing: 0.05em;     /* 헤더만 대문자 + 자간 — Spotify 참고 */

/* 데이터 행 */
color: #f8fafc;
font-size: 14px;
border-bottom: 1px solid #252d3d;

/* 호버 행 */
background: #1e2433;
```

### 5-4. 입력 필드 (Form Input)

```css
background: #1e2433;
border: 1px solid #252d3d;
border-radius: 8px;
color: #f8fafc;
padding: 10px 14px;
font-size: 14px;

/* 포커스 */
border-color: #22c55e;
outline: none;
box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.15);

/* 에러 */
border-color: #ef4444;
box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
```

> Spotify의 인셋 보더 대신 **포커스 글로우 효과**를 사용한다.
> 폼 입력이 많은 대시보드에서 현재 포커스 필드를 명확히 구분해야 하기 때문이다.

### 5-5. 배지 (Badge)

```css
/* 전기 */
background: rgba(245, 158, 11, 0.15);
color: #f59e0b;
border-radius: 6px;
padding: 2px 8px;
font-size: 11px;
font-weight: 600;

/* 원소재 */
background: rgba(99, 102, 241, 0.15);
color: #6366f1;

/* 운송 */
background: rgba(14, 165, 233, 0.15);
color: #0ea5e9;
```

### 5-6. 사이드바 네비게이션

```css
/* 사이드바 컨테이너 */
background: #161b27;
border-right: 1px solid #252d3d;
width: 240px;

/* 활성 메뉴 아이템 */
background: #1e2433;
color: #22c55e;
border-left: 3px solid #22c55e;  /* 활성 인디케이터 */
font-weight: 600;

/* 비활성 메뉴 아이템 */
color: #94a3b8;
font-weight: 400;

/* 호버 */
background: #1e2433;
color: #f8fafc;
```

### 5-7. 토스트 알림

```css
/* 성공 */
background: #161b27;
border: 1px solid #22c55e;
border-left: 4px solid #22c55e;

/* 에러 */
border: 1px solid #ef4444;
border-left: 4px solid #ef4444;

/* 공통 */
border-radius: 8px;
padding: 12px 16px;
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
```

---

## 6. 레이아웃 원칙

### 전체 구조

```
┌──────────┬────────────────────────────────────┐
│          │  Header (56px)                      │
│ Sidebar  ├────────────────────────────────────┤
│ (240px)  │                                     │
│          │  Main Content Area                  │
│          │  (padding: 24px)                    │
│          │                                     │
└──────────┴────────────────────────────────────┘
```

### 간격 시스템 (Spacing)

```
4px   — 아이콘과 텍스트 사이
8px   — 관련 요소 간 간격
12px  — 컴포넌트 내부 패딩 (소)
16px  — 컴포넌트 내부 패딩 (중)
24px  — 카드 패딩, 섹션 간격
32px  — 주요 섹션 간격
48px  — 페이지 레벨 간격
```

### 그리드 시스템

```
KPI 카드:     4열 그리드 (gap: 16px)
차트 영역:    2열 그리드 (gap: 24px) — 큰 차트 / 작은 차트
테이블:       풀 너비 (100%)
```

### 반응형 브레이크포인트

| 브레이크포인트 | 너비 | 변경 사항 |
|---|---|---|
| Mobile | < 768px | 사이드바 숨김 → 하단 네비게이션 |
| Tablet | 768px–1024px | 사이드바 아이콘만 표시 (64px) |
| Desktop | > 1024px | 사이드바 전체 표시 (240px) |
| Wide | > 1280px | KPI 카드 4열, 차트 2열 |

---

## 7. 차트 디자인 가이드

### 색상 일관성

모든 차트에서 활동 유형별 컬러를 동일하게 유지한다.

```
전기  → #f59e0b (Amber)
원소재 → #6366f1 (Indigo)
운송  → #0ea5e9 (Sky)
```

### 차트별 스타일

**월별 배출량 — Stacked Bar Chart**
```
배경: transparent
그리드라인: #252d3d (얇게, 점선)
축 텍스트: #94a3b8, 12px
툴팁 배경: #1e2433, border: #252d3d
바 radius: 4px (top only)
```

**유형별 비중 — Pie Chart**
```
색상: Amber / Indigo / Sky
레이블: 외부 텍스트 (#94a3b8)
중앙 텍스트: 총 배출량 표시 (Donut 형태 권장)
```

**월별 트렌드 — Line Chart**
```
선 색상: #22c55e (HanaLoop Green)
선 두께: 2px
점(dot): 4px, 호버 시 8px
면적 채우기: rgba(34, 197, 94, 0.1) (그라데이션)
```

### 차트 공통 원칙

- 다크 배경에서 차트 색상이 충분히 **채도 높게** 설정한다
- 툴팁은 항상 **단위(kgCO₂e)** 를 함께 표시한다
- 빈 데이터 상태(Empty State)를 반드시 처리한다
- 로딩 중에는 **스켈레톤 UI** 를 표시한다

---

## 8. Depth & Elevation

| 레벨 | 배경색 | 섀도우 | 용도 |
|---|---|---|---|
| **Level 0** | `#0f1117` | 없음 | 페이지 배경 |
| **Level 1** | `#161b27` | `0 2px 8px rgba(0,0,0,0.3)` | 카드, 사이드바 |
| **Level 2** | `#1e2433` | `0 4px 16px rgba(0,0,0,0.4)` | 호버 카드, 드롭다운 |
| **Level 3** | `#252d3d` | `0 8px 24px rgba(0,0,0,0.5)` | 모달, 토스트 |

> Spotify의 강한 섀도우 철학을 계승하되,
> 배경이 순수 블랙이 아닌 블루-그레이 다크이므로 섀도우를 약간 완화한다.

---

## 9. Do's and Don'ts

### ✅ Do

- 배경은 항상 `#0f1117` ~ `#252d3d` 범위의 다크 계열 사용
- KPI 수치는 항상 **32px bold** 로 크게 표시
- 차트 색상은 전기/원소재/운송 **3가지로 일관되게** 유지
- 배출량 증가는 **빨강(#ef4444)**, 감소는 **초록(#22c55e)** 으로 표시
- 단위(kgCO₂e, tCO₂e)는 **항상 수치 옆에** 표시
- 테이블 헤더는 **대문자 + 자간** 으로 데이터와 명확히 구분
- 로딩/에러/빈 상태를 **모든 데이터 영역에** 처리

### ❌ Don't

- HanaLoop Green을 차트 데이터 컬러로 사용하지 않는다 (브랜드 전용)
- 라이트 배경을 주요 Surface에 사용하지 않는다
- 차트에서 유형별 색상을 **혼용하거나 변경**하지 않는다
- 단위 없이 숫자만 표시하지 않는다
- 버튼에 Spotify식 풀 필(9999px)을 사용하지 않는다 (8px radius 유지)
- 배출량 증감 방향 없이 수치만 표시하지 않는다

---

## 10. Tailwind 클래스 레퍼런스

### 자주 사용하는 조합

```tsx
// 페이지 배경
<div className="min-h-screen bg-[#0f1117] text-[#f8fafc]">

// 카드
<div className="bg-[#161b27] border border-[#252d3d] rounded-xl p-6">

// KPI 수치
<span className="text-[32px] font-bold text-[#f8fafc]">1,234</span>
<span className="text-sm text-[#94a3b8]">kgCO₂e</span>

// 증감 (감소)
<span className="text-sm text-[#22c55e]">↓ 5% 전월 대비</span>

// 증감 (증가)
<span className="text-sm text-[#ef4444]">↑ 12% 전월 대비</span>

// Primary 버튼
<button className="bg-[#22c55e] text-[#0f1117] font-semibold px-4 py-2 rounded-lg hover:bg-[#16a34a] transition-colors">

// Secondary 버튼
<button className="border border-[#252d3d] text-[#f8fafc] px-4 py-2 rounded-lg hover:bg-[#1e2433] transition-colors">

// 입력 필드
<input className="bg-[#1e2433] border border-[#252d3d] rounded-lg px-3 py-2.5 text-sm text-[#f8fafc] focus:border-[#22c55e] focus:outline-none focus:ring-2 focus:ring-[#22c55e]/20">

// 에러 입력 필드
<input className="bg-[#1e2433] border border-[#ef4444] rounded-lg px-3 py-2.5 text-sm text-[#f8fafc] focus:outline-none focus:ring-2 focus:ring-[#ef4444]/20">

// 배지 — 전기
<span className="bg-amber-500/15 text-amber-400 text-xs font-semibold px-2 py-0.5 rounded">전기</span>

// 배지 — 원소재
<span className="bg-indigo-500/15 text-indigo-400 text-xs font-semibold px-2 py-0.5 rounded">원소재</span>

// 배지 — 운송
<span className="bg-sky-500/15 text-sky-400 text-xs font-semibold px-2 py-0.5 rounded">운송</span>

// 테이블 헤더
<th className="text-xs font-semibold text-[#94a3b8] uppercase tracking-wider px-4 py-3 bg-[#1e2433]">

// 활성 사이드바 메뉴
<div className="bg-[#1e2433] text-[#22c55e] font-semibold border-l-2 border-[#22c55e] px-4 py-2.5">

// 비활성 사이드바 메뉴
<div className="text-[#94a3b8] hover:bg-[#1e2433] hover:text-[#f8fafc] px-4 py-2.5 transition-colors">
```

---

*이 디자인 시스템은 Spotify Design System의 다크테마 철학을 참고하여
PCF 탄소 배출 대시보드의 데이터 가독성과 전문성에 맞게 재해석되었습니다.*

---

## 11. UI 구현 스킬 가이드

> UI 구현 시 아래 스킬을 순서대로 활용한다.

### 1순위 — 필수 사용

**`frontend-design`**
```bash
npx skills add anthropics/skills@frontend-design
```
- 러프한 아이디어 → 실제 출시 가능한 수준으로 빠르게 전환
- UI 뼈대 잡기, 컴포넌트 구조 설계 시 활용
- 평가 항목 "UI/UX 디자인 25%" 직결

**`UI-UX-Pro-Max`**
```bash
npx skills add nextlevelbuilder/ui-ux-pro-max-skill@ui-ux-pro-max
```
- 뻔한 AI 템플릿이 아닌 진짜 디자이너처럼 시각적 위계, 색상, 맥락 파악
- 데이터 중심 대시보드 UI 방향 설정 시 활용
- KPI 카드 / 차트 배치 결정 시 참고

### 활용 시점

| Phase | 스킬 활용 시점 |
|---|---|
| Phase 1 | `frontend-design` — 레이아웃 + 공통 컴포넌트 구조 설계 |
| Phase 2 | `UI-UX-Pro-Max` — 대시보드 KPI/차트 배치 방향 설정 |
| Phase 2 | `frontend-design` — 각 화면 컴포넌트 구현 |
| 마무리 | 두 스킬로 전체 UI 일관성 검토 |