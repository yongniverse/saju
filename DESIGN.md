---
version: alpha
name: 흰 자개 (White Nacre)
description: 흰 전복 껍데기 안쪽의 진주빛을 근거로 한 사주 만세력 디자인 시스템. 글자는 검정, 글꼴은 Pretendard 하나, 자개 광택은 명식판 한 곳에만 쓴다.
colors:
  primary: "#000000"
  on-primary: "#FFFFFF"
  neutral: "#F6F5F1"
  surface: "#FFFFFF"
  ink: "#000000"
  ink-soft: "#555555"
  line: "#00000024"
  line-strong: "#00000066"
  nacre:
    base: "#FBFAF6"
    blue: "#D6E4F0"
    pink: "#F4E2EC"
    green: "#E2F0E2"
    cream: "#F6F0E0"
  error: "#B3261E"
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
    backgroundColor: "{colors.surface}"
    selectedBackground: "{colors.primary}"
    selectedText: "{colors.on-primary}"
    rounded: "{rounded.sm}"
  text-field:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.line-strong}"
    rounded: "{rounded.sm}"
    height: 52px
  myeongsik-plate:
    backgroundColor: "{colors.nacre.base}"
    rounded: "{rounded.md}"
---

# 흰 자개

## Overview

생년월일시로 명식(네 기둥 여덟 글자)을 세우고 대운을 보여주는 도구다. 화면이 하는 일은 두 가지다. **입력을 빠르고 틀리지 않게 받는 것**, 그리고 **계산한 여덟 글자를 근거와 함께 또렷하게 보여주는 것**.

시각 근거는 흰 전복 껍데기 안쪽이다. 빛을 받는 각도에 따라 옅은 파랑, 분홍, 초록이 비껴 도는 흰 자개. 이 광택은 **명식판 한 곳에만** 쓴다. 나머지는 흰 바탕에 검정 글자로 둔다. 장식을 더하지 않고, 입력과 결과의 위계만으로 화면을 만든다.

## Colors

- **바탕(neutral `#F6F5F1`)**: 아주 옅은 진주빛 회백색. 순백보다 눈이 덜 부시고, 흰 입력 칸과 명식판이 바탕 위에 구분된다.
- **면(surface `#FFFFFF`)**: 입력 칸, 세그먼트 컨트롤의 바탕.
- **검정(ink/primary `#000000`)**: 본문, 제목, 주요 버튼, 선택된 세그먼트. 이 화면의 유일한 강조색이다.
- **옅은 글자(ink-soft `#555555`)**: 보조 설명과 안내. 바탕 대비 6.9:1.
- **선(line `#00000024`, line-strong `#00000066`)**: 표의 칸 구분은 line, 입력 칸 테두리는 line-strong.
- **자개(nacre)**: 명식판 전용. base 위에 blue·pink·green·cream을 낮은 불투명도로 비스듬히 겹친다.
- **오류(error `#B3261E`)**: 입력 오류 문구에만 쓴다.

오행 막대도 검정으로 칠한다. 색으로 오행을 구분하지 않고 한자와 한글 이름을 함께 쓴다.

## Typography

- **Pretendard Variable** 하나로 쓴다. 한자는 Pretendard에 없어서 같은 계열인 **Pretendard JP Variable**이 이어받는다. 두 글꼴 모두 동적 서브셋으로 필요한 글자만 내려받는다.
- 본문 16px, 행간 1.6, 자간 0. 제목(28px)만 -0.02em.
- 굵기는 400(본문), 600(라벨), 700(제목과 명식판 한자)만 쓴다.
- 제목·버튼·라벨은 `word-break: keep-all` + `overflow-wrap: anywhere`. 한글 기울임꼴 금지, `font-synthesis: none`.
- 숫자 입력과 표의 숫자는 `font-variant-numeric: tabular-nums`.

## Layout

- 한 단, 왼쪽 정렬. 폼 최대 폭 480px(모바일 앱 폼과 같은 폭), 결과 최대 폭 760px.
- 폼은 위에서 아래로: 달력 → 생년월일 → 태어난 시 → 성별 → (접힌) 계산 기준 → 버튼. 라벨은 칸 위에 둔다.
- 결과 순서: 기준 안내 → 명식판 → 원국 표 → 오행 → 십성 → 대운 → 올해 세운 → 보관과 공유.
- 묶음 안 간격 8~16px, 묶음 사이 40~64px.
- 모바일(<560px): 버튼은 폭 전체, 명식판 한자 44px, 대운은 가로 스크롤.

## Elevation & Depth

그림자를 쓰지 않는다. 명식판만 자개 광택(겹친 선형 그라데이션 하나와 왼쪽 위 방사형 하이라이트 하나)으로 바탕에서 떠 보이게 한다.

## Shapes

- 입력 칸, 세그먼트, 버튼: 8px.
- 명식판: 12px. 껍데기 조각처럼 조금 더 둥글게.
- 표: 모서리 없음. 바깥 테두리 없이 가로선만.

## Components

널리 쓰이는 입력 컴포넌트를 쓴다.

- **세그먼트 컨트롤**: 달력(양력 / 음력 / 음력 윤달), 성별(남자 / 여자), 태어난 시 방식(시각 입력 / 시진 선택 / 모름). 선택지가 2~3개이고 하나만 고르는 곳. 선택된 칸은 검정 채움.
- **생년월일 칸**: 한 칸에 숫자만 치면 `1990.05.15`로 자동 서식. `inputmode="numeric"`, `autocomplete="bday"`. 휴대폰에서 숫자 키패드가 뜨고, 브라우저 자동완성도 받는다. 날짜를 벗어나면 칸 아래에 바로 알려준다.
- **시각 칸**: `14:30`처럼 자동 서식(24시간). 숫자 키패드.
- **시진 선택**: 12시진을 시각 범위와 함께 고르는 목록(자시 23:30~01:29 …). 정확한 시각은 모르지만 대략의 시간대를 아는 사람용.
- **주요 버튼**: 검정 채움, 높이 52px.
- **명식판**: 흰 자개 바탕, 열마다 기둥 이름, 천간·지지 한자(검정 700), 한글 독음. 일간 열은 한글 독음 아래 검정 밑줄.
- **표**: 가로선(line)만. 머리 행은 600.
- **대운 줄**: 10칸 가로 목록. 현재 대운은 검정 2px 테두리와 "지금".
- **주석(※)**: 계산 기준과 주의 사항. 14px, ink-soft.

## Motion & Micro-interaction

- 결과가 처음 나타날 때 명식판의 자개 광택이 한 번 비껴 지나간다. 반복하지 않는다.
- 컨트롤 상태 변화만 120ms. `prefers-reduced-motion: reduce`이면 모두 끈다.

## Voice & Content Strategy

- 해요체. 버튼은 동사로("명식 보기", "링크 복사", "이 기기에 저장").
- 오류는 무엇이 틀렸는지와 고치는 방법을 함께 쓴다.
- 운세를 단정하지 않는다. 겁주는 표현을 쓰지 않는다. 계산 결과와 해석을 구분한다.

## Do's and Don'ts

Do
- 자개 광택은 명식판에만.
- 강조는 검정 하나로.
- 계산 기준(경도 보정, 자시, 절입, 시진)을 결과 위에 밝힌다.

Don't
- 카드 반복, 그림자, 흐린 원형 배경, 장식 그라데이션(명식판 밖).
- 제목 위 영문 대문자 라벨, 의미 없는 번호(01/02), 아이콘 타일, 버튼 글자 뒤 화살표.
- 가운뎃점으로 이어 붙인 메타 문자열, 모노스페이스 라벨.
- 붓글씨·명조 장식 폰트, 전통 문양 배경.
- 근거 없는 찬사("정확한", "프리미엄"), 공포를 주는 문구("큰일 납니다").
