import json,glob,sys,numpy as np
R=[r for f in sorted(glob.glob(sys.argv[1])) for g in json.load(open(f)) for r in g]
def show(t,Q):
    a=[np.array([r[1] for r in Q if r[0]==k],float) for k in(1,0)]
    if min(map(len,a))<80:return
    print('%-34s n%5d 뻗기 %+.3f 참기 %+.3f 차 %+.3f±%.3f 평균확률 %.2f'%(t,len(Q),a[0].mean(),a[1].mean(),a[0].mean()-a[1].mean(),(a[0].var()/len(a[0])+a[1].var()/len(a[1]))**.5,np.mean([r[2] for r in Q])))
show('전체',R);show('막혀 있던 옆 수비',[r for r in R if r[3]]);show('원래 가능',[r for r in R if not r[3]])
for n,f in(('뒤받침 0',lambda r:r[4]==0),('뒤받침 1+',lambda r:r[4]>0),('바로 옆 동료 0',lambda r:r[5]==0),('바로 옆 동료 1+',lambda r:r[5]>0)):
    show(n,[r for r in R if f(r)])
    for a,b in((-1,.06),(.06,.12),(.12,.2),(.2,1)):show('  %s 확률 %.2f~%.2f'%(n,a,b),[r for r in R if f(r) and a<=r[2]<b])
