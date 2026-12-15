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
- **입력면(field `#0D0C0D`)**: 입력 칸, 세그먼트, 대운 칸의 바탕. 검정과 겨우 구분되는 정도.
- **글씨(ink `#FBF6F8`)**: 흰색에 아주 옅은 분홍을 섞은 자개의 흰빛. 본문 전체.
- **보조 글씨(ink-soft, 68%)**와 **흐린 글씨(ink-faint, 48%, 대비 4.5:1 이상)**: 설명과 빈 값.
- **선(line 16%, line-strong 34%)**: 흰색을 낮은 불투명도로.
- **글씨 광택(sheen)**: 제목과 주요 버튼, 선택된 세그먼트에 흰색에서 옅은 분홍(`#F8E3EC`)으로 넘어가는 그라데이션. 분홍은 아주 약하게, 흰색으로 읽혀야 한다.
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

- 입력 화면은 제목과 폼을 최대 폭 480px의 한 단으로 가운데 배치한다. PC에서는 높이가 충분할 때 세로로도 가운데 맞춘다. 라벨과 결과 본문은 왼쪽 정렬하고, 결과 영역은 최대 폭 760px로 가운데 배치한다.
- 폼은 위에서 아래로: 달력 → 생년월일 → 태어난 시 → 성별 → (접힌) 계산 기준 → 버튼. 라벨은 칸 위에 둔다.
- 결과는 입력 폼 없이 별도 페이지에 표시한다. 명식과 기준 안내 → 명식판 → 원국 표 → 오행 → 십성 → 대운 → 2027년 세운 → 보관과 공유 → 다시 조회하러 가기 순서다. 돌아가면 직전 입력값을 유지한다.
- 묶음 안 간격 8~16px, 묶음 사이 40~64px.
- 모바일(560px 이하): 위에서부터 배치하고 좌우 여백을 최소 16px 둔다. 조회 버튼은 폼 폭 전체, 명식판 한자 44px, 대운은 가로 스크롤.

## Elevation & Depth

그림자를 쓰지 않는다. 명식판은 바탕과 같은 검정이고, 가는 자개 띠 테두리로만 구분한다.

## Shapes

- 입력 칸, 세그먼트, 버튼: 8px.
- 명식판: 12px.
- 표: 모서리 없음. 바깥 테두리 없이 가로선만.

## Components

- **머리**: 제목 "SAJU"(64px, 700, sheen)와 한 줄 소개를 폼 중앙에 맞춘다. 모바일에서는 제목을 48px로 줄인다.
- **배경 길상 문양**: 화면 양쪽에 서로 다른 문양을 세 개씩, 폭 560px 이하 또는 높이 500px 이하에서는 두 개씩 놓는다. 새로고침할 때 순서와 각 구역 안의 위치·크기·회전·불투명도를 바꾸되 문양끼리 겹치지 않게 한다. 인쇄 시 숨긴다.

널리 쓰이는 입력 컴포넌트를 쓴다.

- **세그먼트 컨트롤**: 달력(양력 / 음력 / 음력 윤달), 성별(남자 / 여자), 태어난 시 방식(시각 입력 / 시진 선택 / 모름). 선택지가 2~3개이고 하나만 고르는 곳. 선택된 칸은 sheen 채움에 검정 글씨.
- **생년월일 칸**: 한 칸에 숫자만 치면 `1990.05.15`로 자동 서식. `inputmode="numeric"`, `autocomplete="bday"`. 휴대폰에서 숫자 키패드가 뜨고, 브라우저 자동완성도 받는다. 날짜를 벗어나면 칸 아래에 바로 알려준다.
- **시각 칸**: `14:30`처럼 자동 서식(24시간). 숫자 키패드.
- **시진 선택**: 12시진을 시각 범위와 함께 고르는 목록(자시 23:30~01:29 …). 정확한 시각은 모르지만 대략의 시간대를 아는 사람용.
- **주요 버튼**: sheen 채움에 검정 글씨, 높이 52px.
- **명식판**: 검정 바탕, 가는 자개 띠 테두리. 열마다 기둥 이름, 천간·지지 한자(자개 그라데이션 700, 글자마다 다른 빛 구간), 한글 독음. 일간 열은 독음 아래 옅은 분홍 밑줄.
- **표**: 가로선(line)만. 머리 행은 600.
- **대운 줄**: 10칸 가로 목록. 현재 대운은 옅은 분홍 2px 테두리와 "지금".
- **주석(※)**: 계산 기준과 주의 사항. 14px, ink-soft.

- **입력 보조**: 생년월일 칸 아래에 요일, 반대쪽 달력 날짜, 만 나이를 바로 보여 준다. 시각 칸 아래에는 해당 시진과 보정 시각, 시진 경계(10분 이내)나 23시대일 때의 주의를 한 줄로 쓴다. 안내는 필요할 때만 나타나 입력 화면 높이를 늘리지 않는다.
- **형식 자동 인식**: 붙여 넣거나 자동완성으로 들어온 `1990-05-15`, `1990년 5월 15일`, `90.5.15`, `오후 2시 30분`, `2:30 PM`을 표준 형식으로 바꾼다. 두 자리 연도는 추정하고 그 사실을 알린다.
- **자동 이동**: 생년월일 8자리가 맞으면 시각 칸으로(이전 값은 선택 상태로), 시각 4자리가 맞으면 조회 버튼으로 초점을 옮긴다. 생년월일에서 Enter는 제출이 아니라 다음 칸.
- **윤달**: 음력을 고르면 달력 아래에 그해 윤달을 알린다. 윤달이 없는 해에는 "음력 윤달"을 고를 수 없게 흐리게 둔다.
- **저장한 사람**: 별칭을 붙여 이 기기에 최대 10명까지 저장하고, 입력 화면 맨 위에 가로 칩으로 보여 준다. 칩을 누르면 값이 채워지고, ×로 하나씩, "모두 지우기"로 전부 지운다.
- **로딩**: 1초. 움직임 줄이기 설정이면 생략한다.
- **풀이 섹션**: 제목 옆에 등급 표시(기회 / 보통 / 조심). 기회는 sheen 채움에 검정 글씨, 보통은 실선 테두리, 조심은 점선 테두리라 색 없이도 구분된다. 건강은 기회 대신 "편안". 본문은 문단만 쓰고 카드로 감싸지 않는다. "2027년에 이직해도 될까요?" 판단 하나만 테두리 상자로 강조한다.
- **열두 달 목록**: 한 줄에 달(절입 날짜), 월건, 등급, 키워드. 모바일에서는 두 줄로 접는다.
- **근거 펼치기**: 각 풀이 아래 "이렇게 계산했어요"(details). 기본은 접힘, 14px ink-soft.

## Motion & Micro-interaction

- 결과가 처음 나타날 때 명식판 한자 위로 자개 빛이 한 번 비껴 지나간다. 반복하지 않는다.
- 직접 조회하면 3초 동안 자개 나비가 날아가는 GIF와 “사주를 자세히 보는 중 ..”을 표시한다. 입력 오류와 공유 링크 결과는 바로 표시한다.
- 컨트롤 상태 변화는 120ms. `prefers-reduced-motion: reduce`이면 애니메이션을 끄고 조회 중에는 문구만 표시한다.

## Voice & Content Strategy

- 해요체. 소개는 "2027년 내 사주로 점을 보아요." 한 줄. 버튼은 동사로("내 사주 조회", "링크 복사", "이 기기에 저장").
- 오류는 무엇이 틀렸는지와 고치는 방법을 함께 쓴다.
- 운세를 단정하지 않는다. 겁주는 표현을 쓰지 않는다. 계산 결과와 해석을 구분한다.

## Do's and Don'ts

Do
- 자개빛은 명식판과 은은한 배경 길상 문양에만 쓴다.
- 글씨의 분홍은 아주 약하게. 흰색으로 읽혀야 한다.
- 계산 기준(경도 보정, 자시, 절입, 시진)을 결과 위에 밝힌다.
- 배경 문양은 낮은 불투명도로 두어 콘텐츠의 가독성을 지킨다.

Don't
- 카드 반복, 그림자, 흐린 원형 배경, 장식 그라데이션(명식판 밖).
- 제목 위 영문 대문자 라벨, 의미 없는 번호(01/02), 아이콘 타일, 버튼 글자 뒤 화살표.
- 가운뎃점으로 이어 붙인 메타 문자열, 모노스페이스 라벨.
- 붓글씨·명조 장식 폰트, 불투명하거나 콘텐츠를 가리는 전통 문양 배경.
- 근거 없는 찬사("정확한", "프리미엄"), 공포를 주는 문구("큰일 납니다").
