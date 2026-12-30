import json,glob,sys,numpy as np
# 같은 자료로 '이 규칙대로 골랐다면' 12초 순득점을 추정 (무작위 배정이라 고른 쪽과 배정이 같은 표본만 평균)
R=[r for f in sorted(glob.glob(sys.argv[1])) for g in json.load(open(f)) for r in g]
def pol(n,f):
    c=[f(r) for r in R];x=np.array([r[1] for r,k in zip(R,c) if r[0]==k],float);l=np.mean([r[2] for r,k in zip(R,c) if r[0]==k])
    print('%-34s %+.4f±%.4f 3초뺏김 %.0f%% 선택 몰기/패스/지키기 %s'%(n,x.mean(),x.std()/len(x)**.5,l*100,'/'.join('%.0f%%'%(100*c.count(k)/len(c)) for k in(0,1,2))))
am=lambda *v:int(np.argmax(v))
pol('지금',lambda r:r[3])
pol('지금 점수(셋 비교)',lambda r:am(r[9],r[10],r[11]))
pol('패스 덤만 뺌',lambda r:am(r[9],r[10]-.35,r[11]))
pol('몰기 가치식, 덤 유지',lambda r:am(r[7],r[10],r[11]))
pol('몰기 가치식 + 덤 뺌',lambda r:am(r[7],r[10]-.35,r[11]))
pol('  지키기 없이',lambda r:am(r[7],r[10]-.35))
pol('늘 몰기',lambda r:0);pol('늘 패스',lambda r:1);pol('늘 지키기',lambda r:2)
