import json,sys,glob,numpy as np
D={a:sum((json.load(open(f)) for f in sorted(glob.glob(f"{sys.argv[1]}/{a}*.json"))),[]) for a in("off","on")}
for k in sorted({r["k"] for r in D["off"]}):
    for a in D:
        G=[r for r in D[a] if r["k"]==k];d=np.array([r["gf"]-r["ga"] for r in G]);m=lambda q:np.mean([r[q] for r in G])
        print(f"{k:4} {a:3} n{len(G)} 승점 {np.mean(3*(d>0)+(d==0)):.2f} 득 {m('gf'):.2f} 실 {m('ga'):.2f} 득실 {d.mean():+.2f}±{d.std()/len(d)**.5:.2f} xG {m('xf'):.2f}/{m('xa'):.2f} 9~16m 허용 {m('far'):.1f}")
