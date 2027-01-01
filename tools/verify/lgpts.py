"""전술 리그(tacflat --raw 조각들) 승점표: python3 lgpts.py 폴더..."""
import json,sys,glob
for d in sys.argv[1:]:
    R=[];[R.extend(json.load(open(f))) for f in sorted(glob.glob(d+"/p?.json"))]
    P={};V={};g=dr=0
    for a,b in R:
        g+=a["gf"]+b["gf"];dr+=a["gf"]==b["gf"]
        for x,y in((a,b),(b,a)):
            p=3 if x["gf"]>y["gf"] else 1 if x["gf"]==y["gf"] else 0
            P.setdefault(x["tac"],[]).append(p);V.setdefault((x["tac"],y["tac"]),[]).append(p)
    m={k:sum(v)/len(v) for k,v in P.items()};o=sorted(m,key=lambda k:-m[k])
    best={t:max((k for k in m if k!=t),key=lambda k:sum(V[k,t])/len(V[k,t])) for t in m}
    print(d,len(R),f"골/경기 {g/len(R):.2f} 무 {dr/len(R)*100:.0f}%\n "," · ".join(f"{k} {m[k]:.2f}" for k in o),f"격차 {m[o[0]]-m[o[-1]]:.2f}\n  최선 대응 {len(set(best.values()))}종")
