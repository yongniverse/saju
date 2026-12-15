"""음력 테이블 생성 (한국천문연구원 기준 korean-lunar-calendar 패키지 사용).
출력: assets/js/data/lunar.js  각 음력 연도: [설날 양력(YYYYMMDD), 윤달(0=없음), 월별 일수 문자열('0'=29일,'1'=30일, 윤달 포함 순서)]"""
import sys
from korean_lunar_calendar import KoreanLunarCalendar
c = KoreanLunarCalendar()
def ok(y, m, d, leap): return c.setLunarDate(y, m, d, leap)
rows = []
for y in range(int(sys.argv[1]), int(sys.argv[2]) + 1):
    assert ok(y, 1, 1, False)
    newyear = int(c.SolarIsoFormat().replace('-', '')) if hasattr(c,'SolarIsoFormat') else int(c.getSolarIsoFormat().replace('-', ''))
    leap, bits = 0, ''
    for m in range(1, 13):
        bits += '1' if ok(y, m, 30, False) else '0'
        if ok(y, m, 1, True):
            leap = m
            bits += '1' if ok(y, m, 30, True) else '0'
    rows.append(f'[{newyear},{leap},"{bits}"]')
print(f"// 자동 생성 파일 (tools/gen_lunar.py). 수정하지 마세요.\nexport const LUNAR_START_YEAR = {sys.argv[1]};\nexport const LUNAR = [\n" + ",\n".join(rows) + "\n];")
