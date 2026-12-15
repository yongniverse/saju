"""12절(節) 절입 시각 생성: 태양 겉보기 황경이 315,345,15,...,285도가 되는 순간(UTC).
출력: assets/js/data/solarterms.js  (분 단위 Unix 시간, 연도별 12개: 소한부터 대설까지)"""
import ephem, math, json, sys, datetime

def sun_lon(d):
    s = ephem.Sun(); s.compute(d)
    ecl = ephem.Ecliptic(ephem.Equatorial(s.g_ra, s.g_dec, epoch=d), epoch=d)
    return math.degrees(ecl.lon)

def find(target, guess):
    d = ephem.Date(guess)
    for _ in range(50):
        diff = (target - sun_lon(d) + 540) % 360 - 180
        if abs(diff) < 1e-7: break
        d = ephem.Date(d + diff / 0.9856)
    return d

# 소한(285)이 그 해 첫 절. 각 절의 대략 날짜(양력)
TERMS = [(285,1,6),(315,2,4),(345,3,6),(15,4,5),(45,5,6),(75,6,6),
         (105,7,7),(135,8,8),(165,9,8),(195,10,8),(225,11,7),(255,12,7)]
EPOCH = datetime.datetime(1970,1,1)
out = {}
for y in range(int(sys.argv[1]), int(sys.argv[2]) + 1):
    row = []
    for lon, m, dd in TERMS:
        d = find(lon, f"{y}/{m}/{dd} 00:00").datetime()
        row.append(round((d - EPOCH).total_seconds() / 60))
    out[y] = row
start = min(out)
body = ",\n".join(json.dumps(out[y]) for y in sorted(out))
print(f"// 자동 생성 파일 (tools/gen_solarterms.py). 수정하지 마세요.\n"
      f"// 각 행: 소한,입춘,경칩,청명,입하,망종,소서,입추,백로,한로,입동,대설 의 절입 시각(UTC, 1970년 기준 분)\n"
      f"export const TERM_START_YEAR = {start};\nexport const TERMS = [\n{body}\n];")
