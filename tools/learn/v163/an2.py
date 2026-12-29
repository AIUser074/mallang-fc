import json,glob,sys,numpy as np
R=[r for f in sorted(glob.glob(sys.argv[1])) for g in json.load(open(f)) for r in g]
def tab(t,Q,e):
    print('==',t,len(Q))
    for a,b in zip(e,e[1:]):
        q=[r for r in Q if a<=r[5]-r[7]<b];x=[np.array([r[1] for r in q if r[0]==k],float) for k in(0,1)]
        if min(map(len,x))<150:continue
        print('  가치식 차 %+.1f~%+.1f (평균 %+.3f골) n%5d 실제 %+.3f±%.3f'%(a,b,np.mean([(r[5]-r[7])/10 for r in q]),len(x[0])+len(x[1]),x[0].mean()-x[1].mean(),(x[0].var()/len(x[0])+x[1].var()/len(x[1]))**.5))
e=[-9,-1,-.6,-.4,-.2,0,.2,.4,.6,1,9]
tab('전체',R,e);tab('백패스 상대',[r for r in R if r[9]],e);tab('앞옆 땅볼',[r for r in R if not r[9] and r[8]=='g'],e);tab('스루',[r for r in R if r[8]=='t'],e)
