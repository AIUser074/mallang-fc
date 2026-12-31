import json,sys,numpy as np
XT=["점유","게겐","카운터","피보","롱볼","버스","중립","대인HP"];XS=["제로톱213","2-1-2-1","3-2-1","다이아","2-2-2","3-1-2","박스2211","1-2-2-1"]
R=[]
for f in sys.argv[1:]:
    d=json.load(open(f));R+=d if isinstance(d,list) else d.get("R") or d.get("raw") or list(d.values())[0]
R=[r for r in R if r];print(len(R),"games",np.mean([sum(r["g"]) for r in R]))
def fit(key):
    X=[];Y=[]
    for r in R:
        for s in (0,1):
            v=np.zeros(33);v[32]=1;a,b=r["p"][s],r["p"][1-s];v[a[0]]=1;v[8+a[1]]=1;v[16+b[0]]=1;v[24+b[1]]=1;X.append(v);Y.append(r[key][s])
    X=np.array(X);Y=np.array(Y);P=np.linalg.pinv(X.T@X);B=P@X.T@Y;s2=((Y-X@B)**2).mean()
    return B,P,s2
out={}
for k in("g","xg"):
    B,P,s2=fit(k)
    for g,o in(("s",0),("t",8)):
        f=B[o:o+8]-B[o:o+8].mean();a=B[16+o:24+o]-B[16+o:24+o].mean();se=[]
        for i in range(8):
            c=np.zeros(33);c[o:o+8]-=1/8;c[o+i]+=1;c[16+o:24+o]+=1/8;c[16+o+i]-=1;se.append((c@P@c*s2)**.5)
        out[k,g]=(f,a,se)
for g,N in(("s",XS),("t",XT)):
    print("포메이션" if g=="s" else "지시","  득 실 득실±  | xG득 xG실 차±")
    f,a,se=out["g",g];xf,xa,xs=out["xg",g]
    for i in sorted(range(8),key=lambda i:-(f[i]-a[i])):print(f"{N[i]:<10} {f[i]:+.2f} {a[i]:+.2f} {f[i]-a[i]:+.2f}±{se[i]:.2f} | {xf[i]:+.2f} {xa[i]:+.2f} {xf[i]-xa[i]:+.2f}±{xs[i]:.2f}")
