import json,glob,sys,numpy as np
R=[r for f in sorted(glob.glob(sys.argv[1])) for g in json.load(open(f)) for r in g]
def show(t,Q):
    a=[np.array([r[1] for r in Q if r[0]==k],float) for k in(0,1,2)]
    if min(map(len,a))<60:return
    m=[x.mean() for x in a];s=[x.std()/len(x)**.5 for x in a]
    print('%-26s n%5d  운반 %.3f 패스 %.3f 걷기 %.3f | 운반-패스 %+.3f±%.3f  운반-걷기 %+.3f±%.3f'%(t,len(Q),*m,m[0]-m[1],(s[0]**2+s[1]**2)**.5,m[0]-m[2],(s[0]**2+s[2]**2)**.5))
show('전체',R)
show('가산점 덕에 이김',[r for r in R if r[6]-r[4]<r[7]]);show('가산점 없어도 이김',[r for r in R if r[6]-r[4]>=r[7]])
show('가치식이면 짐',[r for r in R if r[5]<r[7]]);show('가치식도 이김',[r for r in R if r[5]>=r[7]])
for a,b in((0,.33),(.33,.5),(.5,.67),(.67,1.01)):show('위치 %.2f~%.2f'%(a,b),[r for r in R if a<=r[2]<b])
for a,b in((0,5),(5,7.5),(7.5,99)):show('앞 공간 %g~%gm'%(a,b),[r for r in R if a<=r[3]<b])
show('상대가 백패스',[r for r in R if r[9]]);show('상대가 앞·옆 패스',[r for r in R if not r[9]])
