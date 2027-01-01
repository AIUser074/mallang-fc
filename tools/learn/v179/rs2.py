import json,sys,numpy as np
R=[];[R.extend(json.load(open(f))) for f in sys.argv[1:]]
for a,n in enumerate(["강함 그대로","따라붙기만 보통","따라붙기+골킥 보통"]):
    G=[r for r in R if r["on"]==a];g=np.array([r["gf"]-r["ga"] for r in G]);x=np.array([r["xf"]-r["xa"] for r in G]);q=len(G)**.5;m=lambda k:np.mean([r[k] for r in G])
    print(f"{n:12} n{len(G)} 승점 {np.mean(3*(g>0)+(g==0)):.2f} 득 {m('gf'):.2f} 실 {m('ga'):.2f} 득실 {g.mean():+.2f}±{g.std()/q:.2f} xG {m('xf'):.2f}/{m('xa'):.2f} ({x.mean():+.2f}±{x.std()/q:.2f})")
