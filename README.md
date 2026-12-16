# SAJU

서버·DB 없이 브라우저에서만 계산하는 사주 만세력입니다. GitHub Pages가 Jekyll로 자동 빌드합니다.

## 배포
1. 이 폴더를 `saju` 저장소로 올립니다. (다른 이름이면 `_config.yml`의 `baseurl` 수정)
2. 저장소 Settings → Pages → Source: **Deploy from a branch**, Branch: `main` / `(root)`
3. 1~2분 뒤 `https://아이디.github.io/saju/` 에서 열립니다.

## 계산 기준
- 연주: 입춘, 월주: 12절 절입 시각(분 단위). 월간은 오호둔, 시간은 오서둔
- 일주: 율리우스 일수 기준 60갑자
- 시각: 새 조회는 선택한 시진의 가운데 시각을 쓰고, 역사적 한국 시간대와 서머타임을 반영하되 지역 경도는 보정하지 않습니다. 기존 링크에 기록된 지역 경도는 계속 반영합니다.
- 자시: 시진 선택에서는 생일 당일 00:30을 사용합니다. 기존 정확한 시각 링크의 날짜 변경 기준은 유지합니다.
- 대운: 양남음녀 순행·음남양녀 역행, 절입까지 일수 ÷ 3 반올림

## 디자인
`DESIGN.md`(Google DESIGN.md 형식)에 색, 글꼴, 간격, 컴포넌트 규칙이 있습니다. 나전칠기를 본떠 입력 폼에 검은 옻칠 바탕을 쓰고, 배경의 길상 문양과 로고에 자개빛을 더합니다. 제목과 본문, 입력에는 Pretendard를 쓰고, 한자는 Pretendard JP로 보완합니다. 모든 결과 카드 바탕은 같은 단색입니다. 화면을 고칠 때는 이 문서를 먼저 고치고 `assets/css/style.css`의 토큰을 맞춰 주세요.

## 풀이 (AI 없이 규칙 계산)
결과 페이지의 풀이는 AI를 쓰지 않고, 정해진 규칙으로 계산한 뒤 문장표에서 고른 문장만 보여 줍니다. 같은 입력이면 항상 같은 결과가 나옵니다.

- `assets/js/saju/reading.js`: 신강·신약(자리별 가중치), 용신(억부 + 조후 보조), 합·충·형·파·해, 신살(도화·역마·화개·천을귀인·문창·양인), 세운·월운 판정
- `assets/js/saju/texts.js`: 템플릿 문장표 (해요체, 단정·공포 표현 없음)
- `assets/js/saju/compose.js`: 계산 결과에 맞는 문장을 골라 섹션별 풀이로 조립. `composeDays`는 오늘·내일 운세를 만들고, 같은 날이면 늘 같은 문장이 나오도록 문장 변형을 날짜로 고른다
- 다루는 항목: 오늘 운세(그날 일진 + 그달 월운 0.3배, 한국 시간 0시 기준), 타고난 성향, 2027년 흐름과 열두 달(기회/보통/조심), 재물, 직업과 이직, 연애와 결혼(전통 기준: 남자 재성, 여자 관성), 건강 관리, 해볼 일과 피할 일
- 사주 결과는 2027년 풀이부터 시작합니다. 명식판은 표시하지 않으며, 오행은 타고난 성향과 분야별 풀이 사이에 표시합니다. 오늘의 운세는 입력에서 ‘운세 보기’를 고르면 나오는 별도 페이지(fortune.html)에 있습니다. 자개 길상 문양은 입력과 두 결과 화면의 배경에 표시합니다. 배경 나비는 정지 이미지이고, 나비 로딩 GIF는 조회 버튼으로 결과에 들어가거나 사주·운세 결과 사이를 전환할 때 표시합니다.

일부 문장은 be-realdeveloper/saju(MIT)를 바탕으로 했습니다. `THIRD_PARTY_NOTICES.md` 참고.

## 구조
```
index.html              입력 페이지(사주 보기/운세 보기 선택)
result.html             사주 결과와 다시 조회하기
fortune.html            오늘의 운세와 다시 조회하기
_layouts/default.html   두 페이지의 공통 Jekyll 레이아웃
DESIGN.md               디자인 시스템
assets/css/style.css    화면 스타일
assets/images/motifs/   자개풍 길상 문양 배경 그림
assets/js/main.js       화면 처리
assets/js/saju/         계산 로직 (순수 함수)
assets/js/data/         절입 시각·음력 데이터 (자동 생성)
tools/                  데이터 생성 스크립트 (Python, 배포 제외)
tests/                  테스트 (npm test, 배포 제외)
```

## 데이터 다시 만들기
```
pip install ephem korean-lunar-calendar
python3 tools/gen_solarterms.py 1899 2101 > assets/js/data/solarterms.js
python3 tools/gen_lunar.py 1900 2049 > assets/js/data/lunar.js
```

## 검증
- 절입 시각: 한국천문연구원 공표값과 대조 (예: 2024 입춘 02-04 17:27)
- 연·월·일주: 무작위 3,000개 날짜를 별도 라이브러리(lunar_python)와 대조해 전부 일치
- 음력: 1900~2049년 5,565개 날짜를 원본 데이터와 대조해 전부 일치
