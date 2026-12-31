import json,sys,numpy as np
from collections import Counter
FK=["tempo","pas","chan","runs","cross","thru","press","line","width","trans","combo","cpress","rest","state","setp","foul"]
if sys.argv[1]=="bus":FK=["pas","press","line","mark","trans","combo","dbl","rest","cpress","compact","foul","state","setp","tb"];sys.argv.pop(1)
if sys.argv[1]=="ln":FK=["lS","lL","lF"];sys.argv.pop(1)
R=[]
for f in sys.argv[1:]:R+=json.load(open(f))
X=np.array([[1]+[o-.5 for o in r["on"]] for r in R],float);P=np.linalg.inv(X.T@X)
print(len(R),"경기. 카운터 값(중립 값 대비) 효과");o=[]
B={}
for k,fn in(("득",lambda r:r["gf"]),("실",lambda r:r["ga"]),("득실",lambda r:r["gf"]-r["ga"]),("xG차",lambda r:r["xf"]-r["xa"])):
    y=np.array([fn(r) for r in R]);b=P@X.T@y;B[k]=(b,np.sqrt(((y-X@b)**2).mean()*np.diag(P)))
for j in sorted(range(1,len(FK)+1),key=lambda j:B["xG차"][0][j]):print(f"{FK[j-1]:7}"," ".join(f"{k} {B[k][0][j]:+.2f}±{B[k][1][j]:.2f}" for k in B))
for nm,q in(("전부 카운터",1),("전부 중립",0)):
    G=[r for r in R if r["all"]==q];n=len(G);W=[w for r in G for w in r["W"]];m=len(W);a=lambda k,V=W:np.mean([w[k] for w in V if w.get(k) is not None])
    print(f"\n{nm} {n}경기 득 {np.mean([r['gf'] for r in G]):.2f} 실 {np.mean([r['ga'] for r in G]):.2f} xG {np.mean([r['xf'] for r in G]):.2f}/{np.mean([r['xa'] for r in G]):.2f}")
    print(f" 자기 진영 탈환 {m/n:.1f}/경기 위치 {a('u'):.2f} 앞 동료 {a('ah'):.1f} 앞 수비 {a('db'):.1f} | 3초 u{a('u3'):.2f} 수비{a('d3'):.1f} 동료{a('a3'):.1f} | 6초 u{a('u6'):.2f} 수비{a('d6'):.1f} 동료{a('a6'):.1f}")
    print(f" 12초 안: 잃음 {np.mean([w.get('end')=='lost' for w in W]):.0%} (3초 안 {np.mean([w.get('end')=='lost' and w['lt']<3 for w in W]):.0%}) 공격 1/3 {np.mean([w['mx']>.67 for w in W]):.0%} 슛 {np.mean([w.get('s',0) for w in W]):.1%} 골 {np.mean([w.get('g',0) for w in W]):.1%} 슛당 xG {a('xg',[w for w in W if w.get('s')]):.2f}")
    for t,c in(("첫 킥",Counter(w.get("k","없음") for w in W)),("잃은 방식",Counter(w["lk"] for w in W if w.get("end")=="lost"))):print(" ",t,{k:f"{v/m:.0%}" for k,v in c.most_common()})
