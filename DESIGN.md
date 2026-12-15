---
version: alpha
name: 흑칠 자개 (Black Lacquer Nacre)
description: 검은 옻칠 바탕에 자개를 박은 나전칠기를 근거로 한 사주 만세력 디자인 시스템. 바탕은 검정, 글씨는 흰색에 아주 옅은 분홍 그라데이션, 무지갯빛 자개와 전통 길상 문양을 절제해 쓴다.
colors:
  primary: "#FBF6F8"
  on-primary: "#000000"
  neutral: "#000000"
  field: "#0D0C0D"
  ink: "#FBF6F8"
  ink-soft: "#FBF6F8AD"
  ink-faint: "#FBF6F87A"
  line: "#FFFFFF29"
  line-strong: "#FFFFFF57"
  sheen:
    start: "#FFFFFF"
    mid: "#FFF6F9"
    end: "#F8E3EC"
  nacre:
    white: "#FFFFFF"
    pink: "#F6DDE8"
    lavender: "#DCD3F2"
    blue: "#CFE3F3"
    mint: "#DDF1E4"
  error: "#FF9C94"
typography:
  display-hanja:
    fontFamily: Pretendard JP Variable
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: 0em
  title:
    fontFamily: Pretendard Variable
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: -0.02em
  heading:
    fontFamily: Pretendard Variable
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0em
  body:
    fontFamily: Pretendard Variable
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0em
  label:
    fontFamily: Pretendard Variable
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0em
  small:
    fontFamily: Pretendard Variable
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
rounded:
  sm: 8px
  md: 12px
  full: 999px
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
    height: 52px
  segmented:
    backgroundColor: "{colors.field}"
    selectedBackground: "{colors.primary}"
    selectedText: "{colors.on-primary}"
    rounded: "{rounded.sm}"
  text-field:
    backgroundColor: "{colors.field}"
    borderColor: "{colors.line-strong}"
    rounded: "{rounded.sm}"
    height: 52px
  myeongsik-plate:
    backgroundColor: "{colors.neutral}"
    rounded: "{rounded.md}"
---

# 흑칠 자개

## Overview

생년월일시로 명식(네 기둥 여덟 글자)을 세우고 대운을 보여주는 도구다. 화면이 하는 일은 두 가지다. **입력을 빠르고 틀리지 않게 받는 것**, 그리고 **계산한 여덟 글자를 근거와 함께 또렷하게 보여주는 것**.

시각 근거는 나전칠기다. 검은 옻칠 바탕에 전복 껍데기를 박아, 빛을 받으면 흰색 위로 분홍·연보라·하늘·연두가 비껴 돈다. 화면 전체를 이 판으로 본다. 바탕은 검정, 글씨는 자개의 흰빛(아주 옅은 분홍 기운)이다. 무지갯빛 자개는 **명식판 한자**와 **배경에 드문드문 놓이는 길상 문양**에 쓴다. 배경 문양은 학·거북·소나무·모란·구름·복주머니를 본뜬 개별 투명 그림이며, 화면마다 위치·크기·방향을 무작위로 정한다. 문양은 낮은 불투명도로 표시해 글과 입력을 방해하지 않는다.

## Colors

- **바탕(neutral `#000000`)**: 옻칠의 검정. 회색을 섞지 않는다.
- **입력면(field `#0D0C0D`)**: 공유 입력 칸과 대운 칸의 바탕. 조회 폼의 선택 칸은 밝은 바탕(`#FDFCFD`)을 쓴다.
- **글씨(ink `#FBF6F8`)**: 흰색에 아주 옅은 분홍을 섞은 자개의 흰빛. 본문 전체.
- **보조 글씨(ink-soft, 68%)**와 **흐린 글씨(ink-faint, 48%, 대비 4.5:1 이상)**: 설명과 빈 값.
- **선(line 16%, line-strong 34%)**: 흰색을 낮은 불투명도로.
- **글씨 광택(sheen)**: 제목과 주요 버튼에 흰색에서 옅은 분홍(`#F8E3EC`)으로 넘어가는 그라데이션. 분홍은 아주 약하게, 흰색으로 읽혀야 한다.
- **자개(nacre)**: 흰·분홍·연보라·하늘·연두의 무지갯빛. 명식판 한자·테두리 띠와 은은한 배경 길상 문양에 쓴다.
- **오류(error `#FF9C94`)**: 입력 오류 문구에만. 검정 바탕 대비 9:1 이상.

선택 상태와 주요 버튼은 밝은 자개면(sheen)에 검정 글씨로 뒤집어 표시한다. 오행 막대도 sheen으로 칠하고 색으로 오행을 구분하지 않는다.

인쇄할 때는 흰 종이에 검정 글씨로 바꾼다.

## Typography

- **Pretendard Variable** 하나로 쓴다. 한자는 Pretendard에 없어서 같은 계열인 **Pretendard JP Variable**이 이어받는다. 두 글꼴 모두 동적 서브셋으로 필요한 글자만 내려받는다.
- 본문 16px, 행간 1.6, 자간 0. 제목(28px)만 -0.02em.
- 굵기는 400(본문), 600(라벨), 700(제목과 명식판 한자)만 쓴다.
- 제목·버튼·라벨은 `word-break: keep-all` + `overflow-wrap: anywhere`. 한글 기울임꼴 금지, `font-synthesis: none`.
- 숫자 입력과 표의 숫자는 `font-variant-numeric: tabular-nums`.

## Layout

- PC와 모바일 모두 제목과 폼을 최대 폭 480px의 중앙에 배치한다. 선택값은 각 칸의 왼쪽에 정렬한다. PC에서는 높이가 충분할 때 세로로도 가운데 맞춘다. 결과 영역은 최대 폭 760px로 가운데 배치하고 명식 제목과 출생 정보는 가운데, 긴 풀이 본문은 왼쪽 정렬한다.
- 폼 순서는 성별 → 생년월일 → 태어난 시 → 달력 → 조회 버튼이다. 지역 선택은 두지 않는다.
- 결과는 명식판 → 주제별 핵심 풀이 → 명식 자세히 → 공유 → 다시 조회하러 가기 순서다. 돌아가면 직전 입력값을 유지한다.
- 묶음 안 간격 8~16px, 묶음 사이 40~64px.
- 모바일(560px 이하): 위에서부터 배치하고 좌우 여백을 최소 16px 둔다. 조회 버튼은 폼 폭 전체, 명식판 한자 44px, 대운은 가로 스크롤.

## Elevation & Depth

그림자를 쓰지 않는다. 명식판은 바탕과 같은 검정이고, 가는 자개 띠 테두리로만 구분한다.

## Shapes

- 선택 칸은 직각 테두리, 버튼은 8px.
- 명식판: 12px.
- 표: 모서리 없음. 바깥 테두리 없이 가로선만.

## Components

- **머리**: 제목 "SAJU"(64px, 700, sheen)와 한 줄 소개를 폼 중앙에 맞춘다. 모바일에서는 제목을 48px로 줄인다.
- **배경 길상 문양**: 화면 양쪽에 서로 다른 문양을 세 개씩, 폭 560px 이하 또는 높이 500px 이하에서는 두 개씩 놓는다. 넓은 화면에서는 불투명도 62~70%로 자개 윤곽을 살린다. 폭 1080px 이하에서는 입력 화면은 약 40~46%, 글이 많은 결과 화면은 약 28~32%로 줄인다. 새로고침할 때 순서와 각 구역 안의 위치·크기·회전·불투명도를 바꾸되 문양끼리 겹치지 않게 한다. 인쇄 시 숨긴다.

널리 쓰이는 입력 컴포넌트를 쓴다.

- **선택 칸**: 성별, 생년월일, 태어난 시, 달력은 밝은 바탕과 아래 화살표가 있는 기본 선택창을 쓴다. PC와 모바일 모두 생년월일의 연·월·일을 한 줄에 나란히 배치하고, 나머지는 한 줄씩 쓴다. 연도는 올해부터 100년 전까지 내림차순으로 표시한다.
- **태어난 시**: 12개 시진의 시간 범위 또는 ‘입력 안함’을 고른다. 입력하지 않으면 삼주를 표시한다. 새 조회는 출생지 경도를 받지 않으며, 기존 공유 링크의 정확한 시각과 지역 보정은 결과에 그대로 반영한다.
- **주요 버튼**: sheen 채움에 검정 글씨, 높이 52px.
- **명식판**: 검정 바탕, 가는 자개 띠 테두리. 열마다 기둥 이름, 천간·지지 한자(자개 그라데이션 700, 글자마다 다른 빛 구간), 한글 독음. 일간 열은 독음 아래 옅은 분홍 밑줄.
- **표**: 가로선(line)만. 머리 행은 600.
- **대운 줄**: 10칸 가로 목록. 현재 대운은 옅은 분홍 2px 테두리와 "지금".
- **주석(※)**: 계산 기준과 주의 사항. 14px, ink-soft.

- **입력 칸 아래 문구**: 오류와 고치는 법, 음력의 윤달 안내만 쓴다. 미리보기나 설명 문구는 넣지 않는다.
- **생년월일 붙여넣기**: `1990-05-15`, `1990년 5월 15일`, `90.5.15`을 연·월·일 선택값으로 바꾼다. 두 자리 연도는 추정하고 그 사실을 알린다.
- **윤달**: 음력을 고르면 달력 아래에 그해 윤달을 알린다. 윤달이 없는 해에는 "음력 윤달"을 고를 수 없게 흐리게 둔다.
- **저장하지 않음**: 입력값을 이 기기에 저장하지 않는다. 예전 버전이 남긴 저장값은 찾으면 지운다.
- **자시 기준**: 새 폼에는 자시 구간만 표시하고, 계산에는 생일 당일 00:30을 쓴다. 이전 정확한 시각 링크는 기존 정자시·야자시 기준을 유지한다.
- **로딩**: 1초. 움직임 줄이기 설정이면 생략한다.
- **풀이 섹션**: 제목 옆에 등급 표시(기회 / 보통 / 조심). 기회는 sheen 채움에 검정 글씨, 보통은 실선 테두리, 조심은 점선 테두리라 색 없이도 구분된다. 건강은 기회 대신 "편안". 본문은 문단만 쓰고 카드로 감싸지 않는다. "2027년에 이직해도 될까요?" 판단 하나만 테두리 상자로 강조한다.
- **열두 달 목록**: 한 줄에 달(절입 날짜), 월건, 등급, 키워드. 모바일에서는 두 줄로 접는다.
- **핵심 풀이**: 가는 선으로 나눈 각 문단에 핵심 내용과 등급을 먼저 보여 준다. 상세 풀이와 월별 흐름, 명식 표는 필요할 때 펼친다. 계산 근거 목록은 표시하지 않는다.

## Motion & Micro-interaction

- 결과가 처음 나타날 때 명식판 한자 위로 자개 빛이 한 번 비껴 지나간다. 반복하지 않는다.
- 직접 조회하면 3초 동안 자개 나비가 날아가는 GIF와 “사주를 자세히 보는 중 ..”을 표시한다. 입력 오류와 공유 링크 결과는 바로 표시한다.
- 컨트롤 상태 변화는 120ms. `prefers-reduced-motion: reduce`이면 애니메이션을 끄고 조회 중에는 문구만 표시한다.

## Voice & Content Strategy

- 해요체. 소개는 "2027년 내 사주로 점을 보아요." 한 줄. 버튼은 동사로("내 사주 조회", "링크 복사").
- 오류는 무엇이 틀렸는지와 고치는 방법을 함께 쓴다.
- 운세를 단정하지 않는다. 겁주는 표현을 쓰지 않는다. 계산 결과와 해석을 구분한다.

## Do's and Don'ts

Do
- 자개빛은 명식판과 은은한 배경 길상 문양에만 쓴다.
- 글씨의 분홍은 아주 약하게. 흰색으로 읽혀야 한다.
- 시각 미입력과 자시 주의 사항은 명식판 아래에, 일반적인 경도 보정과 절입 안내는 명식 상세에 표시한다.
- 배경 문양은 낮은 불투명도로 두어 콘텐츠의 가독성을 지킨다.

Don't
- 카드 반복, 그림자, 흐린 원형 배경, 장식 그라데이션(명식판 밖).
- 제목 위 영문 대문자 라벨, 의미 없는 번호(01/02), 아이콘 타일, 버튼 글자 뒤 화살표.
- 가운뎃점으로 이어 붙인 메타 문자열, 모노스페이스 라벨.
- 붓글씨·명조 장식 폰트, 불투명하거나 콘텐츠를 가리는 전통 문양 배경.
- 근거 없는 찬사("정확한", "프리미엄"), 공포를 주는 문구("큰일 납니다").
