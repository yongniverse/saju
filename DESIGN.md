---
version: alpha
name: 나전 명식 (Najeon Myeongsik)
description: 조선 책판의 한지와 계선, 나전칠기 함을 근거로 한 사주 만세력 디자인 시스템. 명식(네 기둥) 한 곳에만 나전을 쓰고 나머지는 먹과 한지로 조용하게 둔다.
colors:
  primary: "#2B4560"
  on-primary: "#F3F0E8"
  neutral: "#E6E2D7"
  paper-deep: "#DAD5C8"
  ink: "#26221E"
  ink-soft: "#5A534A"
  lacquer: "#211915"
  lacquer-sheen: "#33261F"
  brass: "#9A7B44"
  brass-text: "#C2AC82"
  cinnabar: "#A33A2C"
  nacre:
    n1: "#EEF3EF"
    n2: "#9FC3D6"
    n3: "#E0BFDF"
    n4: "#B5D8B3"
    n5: "#F3E9D2"
  element:
    wood: "#3F6E5F"
    fire: "#B4432F"
    earth: "#A8822B"
    metal: "#7F7A70"
    water: "#2A2E3A"
typography:
  display-hanja:
    fontFamily: Noto Serif KR
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: 0em
  title:
    fontFamily: Noto Serif KR
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: 0em
  heading:
    fontFamily: Noto Serif KR
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0em
  body:
    fontFamily: Pretendard Variable
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  body-strong:
    fontFamily: Pretendard Variable
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.6
    letterSpacing: 0em
  small:
    fontFamily: Pretendard Variable
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  table-hanja:
    fontFamily: Noto Serif KR
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0em
rounded:
  none: 0px
  sm: 2px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
motion:
  nacre-reveal:
    duration: 1400ms
    delay: 120ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  control:
    duration: 120ms
    timingFunction: ease-out
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.sm}"
    padding: 12px 24px
  myeongsik-board:
    backgroundColor: "{colors.lacquer}"
    borderColor: "{colors.brass}"
    rounded: "{rounded.none}"
  ruled-table:
    borderColor: "{colors.cinnabar}"
    rounded: "{rounded.none}"
---

# 나전 명식

## Overview

사주 만세력은 생년월일시로 명식(命式, 네 기둥 여덟 글자)을 세우는 도구다. 사용자는 자기 사주를 처음 보는 일반인과, 다른 만세력과 결과를 대조하는 사람이다. 화면의 할 일은 하나다. **입력한 날짜로 계산한 여덟 글자를 정확하게, 근거와 함께 보여준다.**

시각 근거는 두 가지 실물이다.

- **조선 책판(冊板)**: 한지 위에 먹으로 찍은 글자, 붉은 계선(界線)으로 나눈 칸, 판 둘레를 두 줄로 두른 광곽(匡郭, 사주쌍변). 입력 화면과 표는 이 질서를 따른다.
- **나전칠기 함**: 검은 옻칠 바탕에 전복 껍데기를 박아 넣은 자개. 가는 자개 띠를 끊어 붙이는 끊음질, 모서리를 감싸는 황동 감잡이 장식.

나전은 **명식판 한 곳에만** 쓴다. 이 화면에서 가장 중요한 정보가 여덟 글자이고, 자개는 귀한 물건에만 박았기 때문이다. 나머지는 한지와 먹으로 조용하게 둔다.

분위기는 박물관 진열장이 아니라 잘 만든 문방구다. 고풍스러운 흉내(한지 질감 이미지, 붓글씨 폰트, 문양 남발)는 쓰지 않는다.

## Colors

- **한지(neutral `#E6E2D7`)**: 페이지 바탕. 표백하지 않은 닥종이의 회색 기운이 도는 미색으로, 노란 크림색과 구분된다.
- **먹(ink `#26221E`)**, **옅은 먹(ink-soft `#5A534A`)**: 본문과 보조 글자. 순검정 대신 먹의 갈색 기운을 쓴다.
- **쪽빛(primary `#2B4560`)**: 사용자가 누르는 것에만 쓴다. 쪽 염료로 짙게 물들인 남색.
- **주사(cinnabar `#A33A2C`)**: 책판의 붉은 계선, 현재 대운 표시처럼 구조를 나타낼 때만 쓴다. 장식용 강조색이 아니다.
- **흑칠(lacquer `#211915`)**, **황동(brass `#9A7B44`)**: 명식판 전용.
- **자개(nacre n1~n5)**: 명식판 한자에만 쓰는 진주빛 그라데이션. 파랑·분홍·초록이 비껴 도는 전복 껍데기 색이다. 실제 자개 조각처럼 글자마다 그라데이션의 다른 구간이 보이게 위치를 어긋나게 둔다.
- **오방색(element)**: 오행을 나타낼 때만 쓴다. 목=청, 화=적, 토=황, 금=백, 수=흑의 전통 대응을 따르되, 한지 위에서 읽히도록 채도를 낮췄다. 색만으로 구분하지 않고 항상 한자와 한글을 함께 쓴다.

대비: 먹/한지 13:1 이상, 옅은 먹/한지 6:1 이상, 쪽빛 버튼 글자 9:1 이상, 명식판 보조 글자(brass-text)/흑칠 7:1 이상.

## Typography

- **Noto Serif KR**: 한자와 제목. 조선 목판 해서체에서 내려온 명조 계열이라 한자와 한글이 한 호흡으로 읽힌다. 명식판 한자는 700, 제목은 600.
- **Pretendard Variable**: 본문, 입력 칸, 표 안의 한글 설명. 읽기용 글자에 장식을 싣지 않는다.

규칙 (oh-my-design `hangul` 규칙을 따른다):

- 본문 16px, 행간 1.6. 자간은 모든 크기에서 0.
- 제목·버튼·라벨은 `word-break: keep-all` + `overflow-wrap: anywhere`.
- 한글에 기울임꼴을 쓰지 않는다. `font-synthesis: none`.
- `<html lang="ko">`. 한자 표기 요소에는 `lang="ko-Hani"`를 쓰지 않는다(한국 자형을 유지).
- 페이지 제목 「四柱萬歲曆」만 세로쓰기(`writing-mode: vertical-rl`)로 판심제처럼 세운다. 다른 곳에는 세로쓰기를 쓰지 않는다.

## Layout

- 한 단, 왼쪽 정렬, 본문 최대 폭 680px. 명식판과 표는 최대 760px까지 넓힌다.
- 머리: 왼쪽에 한글 제목과 한 줄 설명, 오른쪽 끝에 세로 한자 제목.
- 순서: 입력 → 기준 안내 → 명식판 → 원국 표 → 오행 → 십성 → 대운 → 올해 세운 → 내보내기 → 고지.
- 기둥 순서는 전통대로 오른쪽부터 연·월·일·시. 화면 왼쪽부터 시·일·월·연.
- 묶음 안 간격(8~16px)과 묶음 사이 간격(40~64px)을 분명히 다르게 둔다.
- 모바일(<560px): 명식판 한자를 44px로 줄이고, 대운 줄은 가로 스크롤.

```
┌─────────────────────────────────────────────┐
│ 사주 만세력                              四 │
│ 생년월일시로 명식을 세웁니다              柱 │
│                                           萬 │
│ ╔═════════════════════════════════════╗  歲 │
│ ║ 양력 · 음력 │ 생년월일 │ 시각 │ 성별 ║  曆 │
│ ╚═════════════════════════════════════╝     │
│ [ 명식 세우기 ]                             │
│                                             │
│ ※ 기준 안내                                 │
│ ▓▓▓▓ 흑칠 명식판 (자개 한자 여덟 자) ▓▓▓▓  │
│ ╔ 원국 표 (계선) ╗                          │
│ 오행 막대 · 십성 개수 · 대운 줄 · 세운      │
└─────────────────────────────────────────────┘
```

## Elevation & Depth

그림자를 쓰지 않는다. 깊이는 재질 차이로만 만든다. 한지는 평면이고, 명식판은 옻칠의 아주 옅은 광택(lacquer에서 lacquer-sheen으로 가는 방사형 그라데이션 하나)으로만 깊이를 낸다.

## Shapes

- 모서리: 입력 칸과 버튼 2px, 표와 명식판 0px.
- 광곽: 원국 표 바깥은 주사색 이중선(`border: 3px double`), 안쪽 칸은 주사색 1px 선을 55% 불투명도로.
- 명식판: 황동 1px 안쪽 테두리와 네 모서리의 감잡이(L자 황동 장식). 기둥 사이는 끊음질처럼 가는 자개 선.

## Motion & Micro-interaction

- 결과가 처음 나타날 때 명식판 한자 위로 자개 빛이 한 번 지나간다(`nacre-reveal`). 반복하지 않는다.
- 그 밖의 등장 애니메이션은 없다. 버튼과 입력 칸의 상태 변화만 120ms.
- `prefers-reduced-motion: reduce`이면 자개 빛 이동도 끈다.

## Voice & Content Strategy

- 해요체. 버튼은 동사로 끝나게 쓴다("명식 세우기", "링크 복사", "이 기기에 저장").
- 계산 기준은 숨기지 않고 "※"로 시작하는 주석으로 쓴다. 조선 문서의 협주(夾註)처럼, 본문보다 작고 옅게.
- 오류는 무엇이 틀렸는지와 고치는 방법을 함께 쓴다. 사과하지 않는다.
- 운세를 단정하지 않는다. 계산 결과와 해석을 구분한다.

## Components

- **명식판**: 흑칠 바탕. 열마다 위에 기둥 이름(時·日·月·年과 한글), 가운데 천간·지지 한자(자개), 아래에 한글 독음. 일간 열은 황동 밑줄로 구분한다.
- **원국 표**: 광곽과 계선. 첫 열은 항목 이름. 한자는 table-hanja, 설명은 small.
- **오행 막대**: 다섯 줄. 한자·한글·개수와 오방색 막대. 막대 길이는 개수/8.
- **대운 줄**: 10칸. 칸마다 나이, 세로로 천간·지지. 현재 대운은 주사색 테두리와 "지금" 표기.
- **주석(※)**: 계산 기준과 주의 사항. 좌측 강조 막대를 쓰지 않는다.
- **버튼**: 주요 행동은 쪽빛 채움, 보조 행동은 먹색 1px 테두리.

## Do's and Don'ts

Do
- 나전은 명식판에만. 한 화면에 반짝이는 곳은 한 곳.
- 오행 색은 오행을 나타낼 때만, 항상 글자와 함께.
- 계산 기준(경도 보정, 자시, 절입 시각)을 결과 옆에 밝힌다.

Don't (oh-my-design slop 규칙 기준)
- 모든 구역을 같은 카드로 감싸지 않는다(LAYOUT-02, VISUAL-03).
- 제목 위에 영문 대문자 라벨이나 장식용 라벨을 달지 않는다(TYPE-02).
- 순서가 아닌 내용에 01/02/03 번호를 붙이지 않는다(LAYOUT-04).
- 보라·청록 그라데이션, 흐린 원형 배경, 그라데이션 글자를 명식판 밖에서 쓰지 않는다(VISUAL-05).
- 붓글씨 폰트, 한지 질감 사진, 단청·태극 문양을 장식으로 깔지 않는다.
- 링크와 버튼 글자 뒤에 화살표를 붙이지 않는다. 메타 정보를 가운뎃점으로 이어 붙이지 않는다.
- 근거 없는 찬사 문구("정확한", "프리미엄")를 쓰지 않는다(COPY-01).
