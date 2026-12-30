import json,glob,sys,numpy as np
R=[r for f in sorted(glob.glob(sys.argv[1])) for g in json.load(open(f)) for r in g]
def show(t,Q,mn=120):
    a=[np.array([r[1] for r in Q if r[0]==k],float) for k in(0,1,2)]
    if min(map(len,a))<mn:return
    s=[x.var()/len(x) for x in a];L=[np.mean([r[2] for r in Q if r[0]==k])*100 for k in(0,1,2)]
    print('%-22s n%5d 몰기 %+.3f 패스 %+.3f 지키기 %+.3f | 몰기-패스 %+.3f±%.3f 지키기-패스 %+.3f±%.3f | 3초뺏김 %.0f/%.0f/%.0f'%(t,len(Q),*[x.mean() for x in a],a[0].mean()-a[1].mean(),(s[0]+s[1])**.5,a[2].mean()-a[1].mean(),(s[2]+s[1])**.5,*L))
show('전체',R)
for k,n in enumerate(('1등 몰기','1등 패스','1등 지키기')):show(n,[r for r in R if r[3]==k])
for a,b in((0,.33),(.33,.5),(.5,.67),(.67,1.01)):show('위치 %.2f~%.2f'%(a,b),[r for r in R if a<=r[4]<b])
show('앞에 수비 없음',[r for r in R if r[6]==0]);show('앞에 수비 있음',[r for r in R if r[6]>0]);show('붙은 수비 2+',[r for r in R if r[5]>1])
show('뒤로 패스',[r for r in R if r[13]]);show('스루',[r for r in R if r[12]=='t']);show('앞·옆 땅볼',[r for r in R if not r[13] and r[12]=='g'])
E=[-9,-1.5,-1,-.6,-.3,0,.3,.6,1,9]
for nm,f in(('몰기 가치식-패스(덤 뺌)',lambda r:r[7]-(r[10]-.35)),('몰기 지금점수-패스',lambda r:r[9]-r[10])):
    print('==',nm)
    for a,b in zip(E,E[1:]):show('  %+.1f~%+.1f'%(a,b),[r for r in R if a<=f(r)<b],80)
print('== 지키기 지금점수-패스')
for a,b in zip(E,E[1:]):show('  %+.1f~%+.1f'%(a,b),[r for r in R if a<=r[11]-r[10]<b],80)
