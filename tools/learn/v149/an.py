import json,glob,numpy as np,collections,sys
R=[r for f in sorted(glob.glob(sys.argv[1])) for g in json.load(open(f)) for r in g];print(len(R))
def show(R,t,mn=250):
    P=collections.defaultdict(lambda:[[],[]])
    for a,b,gap,u,pr,A,r in R:
        k=tuple(sorted((a,b)));chosen=a if A else b;P[k][0 if chosen==k[0] else 1].append(r)
    print('==',t)
    for k,(x,y) in sorted(P.items(),key=lambda z:-len(z[1][0])-len(z[1][1])):
        if len(x)+len(y)<mn:continue
        x=np.array(x,float);y=np.array(y,float);d=x.mean()-y.mean();s=(x.var()/len(x)+y.var()/len(y))**.5
        print('%s vs %s n%d  %.3f / %.3f  차이 %+.3f±%.3f %s'%(k[0],k[1],len(x)+len(y),x.mean(),y.mean(),d,s,'***' if abs(d)>2*s else ''))
show(R,'전체')
show([r for r in R if r[3]<.4],'자기 진영',200);show([r for r in R if r[3]>=.6],'공격 진영',200)
