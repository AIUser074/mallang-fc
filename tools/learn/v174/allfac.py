import json,sys,numpy as np
K=dict(tempo=3,pas=3,chan=3,runs=3,cross=3,thru=3,shoot=3,press=3,line=3,width=3,mark=3,trans=3,combo=3,dbl=3,cpress=3,compact=3,rest=3,foul=2,state=3,setp=3,pivot=2,trap=2,gkplay=3)
if sys.argv[1]=="ch":K=dict(pA=3,pB=3,pC=3,pE=3,pG=3);sys.argv.pop(1)
if sys.argv[1]=="sel":K=dict(v=5);sys.argv.pop(1)
R=[]
for f in sys.argv[1:]:
    d=json.load(open(f));R+=d
print(len(R),"games",np.mean([sum(r["g"]) for r in R]))
# 득실 차 하나로: y = f(내 지시) - f(상대 지시)
cols=[(k,v) for k,n in K.items() for v in range(n)];ix={c:i for i,c in enumerate(cols)};ks=list(K)
X=np.zeros((len(R),len(cols)))
for m,r in enumerate(R):
    for j,k in enumerate(ks):X[m,ix[k,r["p"][0][j]]]+=1;X[m,ix[k,r["p"][1][j]]]-=1
P=np.linalg.pinv(X.T@X);res={}
for q in("g","xg"):
    y=np.array([r[q][0]-r[q][1] for r in R]);b=P@X.T@y;s2=((y-X@b)**2).mean()
    for k,n in K.items():
        for v in range(n):
            c=np.zeros(len(cols))
            for w in range(n):c[ix[k,w]]-=1/n
            c[ix[k,v]]+=1;res[q,k,v]=(c@b,(c@P@c*s2)**.5)
rng=lambda k:max(res["xg",k,v][0] for v in range(K[k]))-min(res["xg",k,v][0] for v in range(K[k]))
for k in sorted(K,key=lambda k:-rng(k)):
    print(f"{k:8}"," | ".join(f"{v}: {res['g',k,v][0]:+.2f} xG {res['xg',k,v][0]:+.2f}" for v in range(K[k])),f"  ±{res['g',k,0][1]:.2f}/{res['xg',k,0][1]:.2f}")
if "pa" in R[0]:
    for v in range(5):
        o=[(r,s) for r in R for s in(0,1) if r["p"][s][0]==v]
        print(["짧게 지금","짧게 선택만","섞어서","직선 지금","직선 선택만"][v],len(o),"득 %.2f 실 %.2f 땅볼 %.0f 롱볼 %.1f 걷어냄 %.1f 점유 %.0f%%"%tuple([np.mean([r["g"][s] for r,s in o]),np.mean([r["g"][1-s] for r,s in o]),np.mean([r["pa"][s] for r,s in o]),np.mean([r["lg"][s] for r,s in o]),np.mean([r["cr"][s] for r,s in o]),100*np.mean([r["own"][s]/max(1,sum(r["own"])) for r,s in o])]))
