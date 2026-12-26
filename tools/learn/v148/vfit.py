import json,numpy as np
from scipy.optimize import minimize
A=np.array([r for g in json.load(open('val.json')) for r in g],float);A=A[A[:,7]==0]
u,c,nb,gn,pv,ov,lv,_,g,a,pr=A.T;nb=nb.astype(int)
old=.005*np.exp(3.2*u)*(1-.45*c*c);geo=np.where(pv>old*1.03,pv/.85,0)
def V(p):
    b=np.exp(p[0]+p[1]*u)*(1-p[4]*c*c)+np.exp(p[2])/(1+np.exp(-(u-p[3])/.035))*np.exp(-c*c*p[9]);e=np.array([p[5],p[6],p[7],0,0])[nb]*np.clip((u-.3)/.3,0,1)
    return np.maximum(b,p[8]*geo)+e
def nll(p,y=g):
    v=np.clip(V(p),1e-4,.95);return -(y*np.log(v)+(1-y)*np.log(1-v)).sum()
p0=[np.log(.0115),2.35,np.log(.05),.77,.3,.13,.06,.015,.5,1.5]
r=minimize(nll,p0,method='Nelder-Mead',options=dict(maxiter=20000,maxfev=20000,xatol=1e-4,fatol=.05));p=r.x
print('옛 식 손실',round(-(g*np.log(np.clip(pv+ov,1e-4,.95))+(1-g)*np.log(1-np.clip(pv+ov,1e-4,.95))).sum(),1),'새 식',round(r.fun,1));print(np.round(p,3),'base',round(np.exp(p[0]),4),'step',round(np.exp(p[2]),4))
v=V(p)
for lo,hi in [(0,.2),(.2,.35),(.35,.5),(.5,.65),(.65,.75),(.75,.85),(.85,1.01)]:
    m=(u>=lo)&(u<hi);print(lo,hi,'실제 %.3f 새 %.3f 옛 %.3f'%(g[m].mean(),v[m].mean(),(pv+ov)[m].mean()),'| 뺏은순간 실제 %.3f 새 %.3f'%(g[m&(gn==1)].mean(),v[m&(gn==1)].mean()),'| 중앙/측면 실제 %.3f/%.3f 새 %.3f/%.3f'%(g[m&(c<.4)].mean(),g[m&(c>.6)].mean(),v[m&(c<.4)].mean(),v[m&(c>.6)].mean()))
for k in range(5):
    m=(nb==k)&(u>.45);print('뒤',k,'실제 %.3f 새 %.3f 옛 %.3f'%(g[m].mean(),v[m].mean(),(pv+ov)[m].mean()))
for lo,hi in [(0,.1),(.1,.6),(.6,2)]:
    m=(pr>=lo)&(pr<hi)&(gn==0)&(u>.5);print('압박',lo,hi,'실제 %.3f 새 %.3f'%(g[m].mean(),v[m].mean()))
print('--- 압박별 (득점-실점) 실제 vs 가치식 V')
def cl(x,a,b):return np.clip(x,a,b)
hold=None
Vn=v;ls=cl(.06+np.minimum(1,pr*.6)*(1.15-.6*.3)*.4,0,.6)
# opp value at same spot, mirrored, no men-behind info -> table base only
uu=1-u;L=np.exp(p[0]+p[1]*uu)*(1-p[4]*c*c)+np.exp(p[2])/(1+np.exp(-(uu-p[3])/.035))*np.exp(-c*c*p[9])
now=(1-ls)*Vn-ls*L
for lo,hi in [(0,.3),(.3,.55),(.55,.75),(.75,1.01)]:
    for a1,b1 in [(0,.05),(.05,.4),(.4,.8),(.8,2)]:
        m=(u>=lo)&(u<hi)&(pr>=a1)&(pr<b1)
        if m.sum()>150:print(f'깊이 {lo}~{hi} 압박 {a1}~{b1} n{int(m.sum())} 득점 %.3f 실점 %.3f 순 %.3f±%.3f | V %.3f 지금 버티기값 %.3f'%(g[m].mean(),a[m].mean(),(g-a)[m].mean(),((g+a)[m].mean()/m.sum())**.5,Vn[m].mean(),now[m].mean()))
