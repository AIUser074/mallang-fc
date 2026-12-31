import json,sys,numpy as np
S=[]
for f in sys.argv[1:]:
    for r in json.load(open(f)):
        for s in r["S"]:
            if s.get("f") and s["rs"]!="pk":S.append((s["f"],s["x"],s["g"],r["lv"]))
print(len(S),"슛")
F=np.array([s[0] for s in S]);X0=np.array([s[1] for s in S]);Y=np.array([s[2] for s in S],float)
d,a,op,blk,prs,hd,lone,ko=F.T[:8]
def feat():return np.stack([np.ones(len(d)),d,np.maximum(d-10,0),a,np.maximum(op,.02),blk==1,blk==2,blk>=3,prs,hd,lone,np.clip((ko-5)/7.5,0,1)],1).astype(float)
X=feat();tr=np.arange(len(Y))%4!=0
def fit(X,Y):
    w=np.zeros(X.shape[1])
    for _ in range(40):
        p=1/(1+np.exp(-X@w));H=X.T@(X*(p*(1-p))[:,None])+np.eye(len(w))*.5;w+=np.linalg.solve(H,X.T@(Y-p)-.5*w)
    return w
w=fit(X[tr],Y[tr]);p=1/(1+np.exp(-X@w));te=~tr
ll=lambda q:-np.mean(Y[te]*np.log(np.clip(q[te],.005,.995))+(1-Y[te])*np.log(1-np.clip(q[te],.005,.995)))
print("검증 로그손실 옛 %.4f 새 %.4f"%(ll(X0),ll(p)))
wf=fit(X,Y);print("계수",[round(float(x),3) for x in wf]);p=1/(1+np.exp(-X@wf))
def row(n,m):
    if m.sum()>20:print(f"{n:10} n{m.sum():5} 실제 {Y[m].mean():.3f} 옛 {X0[m].mean():.3f} 새 {p[m].mean():.3f}")
row("전체",d>0)
for lo,hi in((0,4),(4,6),(6,8),(8,10),(10,12),(12,14),(14,16),(16,19),(19,60)):row(f"{lo}-{hi}m",(d>=lo)&(d<hi))
for b in range(4):row(f"수비 {b}",blk==b)
row("헤더",hd==1);row("혼자",lone==1)
for q in((0,.05),(.05,.1),(.1,.2),(.2,.35),(.35,.5),(.5,1)):row(f"새 {q}",(p>=q[0])&(p<q[1]))
