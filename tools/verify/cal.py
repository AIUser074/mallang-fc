"""빠른 시뮬 보정: python3 cal.py 버전 조각.json ...  (--dry면 season.js를 안 고침)"""
import json,re,sys,math,os
import numpy as np
dry="--dry" in sys.argv;A=[a for a in sys.argv[1:] if a!="--dry"];v=A[0];R=[]
for f in A[1:]:R+=json.load(open(f))
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../js/season.js");s=open(P).read()
ST,S0=map(float,re.search(r"S_STAR=([\d.]+),S_STAR0=([\d.]+)",s).groups())
def pois(x,y,off=0):
    X=np.c_[np.ones(len(x)),x];b=np.array([math.log(max(y.mean(),1e-9)),0.]);off=np.broadcast_to(off,y.shape)
    for _ in range(60):
        l=np.exp(X@b+off);b=b+np.linalg.solve(X.T@(X*l[:,None]),X.T@(y-l))
    return b
d=np.array([x for r in R for x in(r["d"],-r["d"])]);g=np.array([x for r in R for x in r["g"]],float);star=np.array([x for r in R for x in r["star"]])
a,b=pois(d,g,ST*(star-S0));dr=np.mean([r["g"][0]==r["g"][1] for r in R])*100
tot=lambda j:np.array([sum(p[j] for p in r["ps"] if p[0]==t) for r in R for t in(0,1)],float)
T={k:pois(d,tot(j)) for k,j in dict(kp=5,sh=6,tk=7,it=8,dr=9,sv=10).items()};ast=tot(4).sum()/max(1,g.sum())
def per90(rows):
    G={};M={}
    for p in rows:
        if p[1]!="gk":G[p[1]]=G.get(p[1],0)+p[3];M[p[1]]=M.get(p[1],0)+p[2]
    return{k:G[k]/max(M[k],1)*90 for k in G}
w=per90([p for r in R for p in r["ps"]]);fw=round(w["fw"],3);F={}
for r in R:
    for t in(0,1):F.setdefault(r["shape"][t],[]).append([p for p in r["ps"] if p[0]==t])
QF={k:{q:round(x,3) for q,x in per90([p for m in V for p in m]).items()} for k,V in F.items() if len(V)>=40}
print(f"{len(R)}경기 경기당 {2*g.mean():.2f}골 무 {dr:.0f}%  QS a={a:.3f} b={b:.3f}  도움/골 {ast:.2f}  fw/90 {fw}",{k:round(x/fw,3) for k,x in w.items()});print({k:[round(float(x),4) for x in c] for k,c in T.items()});print({k:len(V) for k,V in F.items()});print(QF)
if dry:sys.exit()
def sub(p,r):
    global s
    s,n=re.subn(p,lambda m:r,s,count=1);assert n==1,p
sub(r"const QS=\{a:[^,]*,b:[^,]*,home:0\};/\*.*?\*/",f"const QS={{a:{a:.3f},b:{b:.3f},home:0}};/* fitted on {len(R)} engine matches with real world line-ups (v{v}): {2*g.mean():.2f} goals a game, {dr:.0f}% draws */")
sub(r"S_QT=\{.*?\},S_QAST=[\d.]+","S_QT={"+",".join(f"{k}:[{T[k][0]:.3f},{T[k][1]:.4f}]" for k in("sh","kp","tk","it","dr","sv"))+f"}},S_QAST={ast:.2f}")
q={k:round(x/fw,3) for k,x in w.items()};sub(r"g:\{df:[^}]*\}/\*.*?\*/",f"g:{{df:{q['df']},cm:{q['cm']},dm:{q['cm']},wg:{q['wg']},am:{q['am']},fw:1}}/* v{v}: engine goals per 90 by slot (fw {fw}), 6-minute matches, starters and subs alike */")
sub(r"const S_QF=\{.*\};",f"const S_QF={json.dumps(QF)};");sub(r"/0\.\d+/\(S_QW",f"/{fw}/(S_QW");open(P,"w").write(s)
