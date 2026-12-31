import json,sys
R=[]
for f in sys.argv[1:]:R+=json.load(open(f))
for D in(0,1):
    G=[r for r in R if r["D"]==D];n=len(G);print(["카운터","중립"][D],n,"득 %.2f 실 %.2f"%(sum(r["g"][0] for r in G)/n,sum(r["g"][1] for r in G)/n))
    S=[s for r in G for s in r["sh"] if not s["me"]]
    def row(l,q):
        x=[s for s in S if q(s)]
        if x:print(f"  {l:12} 슛 {len(x)/n:5.2f} xG {sum(s['xg'] for s in x)/n:.2f} 골 {sum(s['g'] for s in x)/n:.2f} 비 {sum(s['g'] for s in x)/max(.01,sum(s['xg'] for s in x)):.2f}")
    row("전체",lambda s:1);row("슛 없는 골",lambda s:s["res"]=="none");row("세트피스",lambda s:s["set"] or s.get("rs"))
    for a,b in((0,6),(6,9),(9,12),(12,15),(15,18),(18,22),(22,60)):row(f"{a}-{b}m",lambda s:s["res"]!="none" and a<=s["d"]<b)
