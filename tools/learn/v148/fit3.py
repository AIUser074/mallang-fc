import json,numpy as np
D=[r for g in json.load(open('f3.json')) for r in g if r and r.get('res')];print(len(D))
A=lambda f,lo=-1e9,hi=1e9:np.array([min(max(f(r),lo),hi) for r in D],float)
lane=A(lambda r:r['lane'],-150,200);op=A(lambda r:r['op'],-60,300);nt=A(lambda r:r['ndot'] if r['nd']!=9 else -1);pr=A(lambda r:r['pr'],0,2);sc=A(lambda r:r['sc']);ctl=A(lambda r:r['ctl']);l=A(lambda r:r['l']);mk=A(lambda r:r['mt'][0],0,300);ms=A(lambda r:r['mt'][1]);mm=A(lambda r:r['mm'] or 0)
y=np.array([r['res'] in('ok','mate') for r in D],float)
old=(.24+.73/(1+np.exp(-(lane-2)/14)))*(1-.42*np.clip((nt-.45)/.4,0,1))*np.clip(.5+(op-30)/110,.4,1)
def tab(n,m,*q):
    if m.sum()>20:print(n,int(m.sum()),'실제 %.2f'%y[m].mean(),' '.join('%.2f'%z[m].mean() for z in q))
def show(*q):
    for a,b in [(-151,-30),(-30,-8),(-8,8),(8,25),(25,50),(50,90),(90,201)]:tab(f'lane {a}..{b}',(lane>=a)&(lane<b),*q)
    c=lane>30
    for a,b in [(0,35),(35,55),(55,80),(80,120),(120,301)]:tab(f' lane>30 상대-받는곳 {a}..{b}',c&(mk>=a)&(mk<b),*q)
    for a,b in [(-61,30),(30,60),(60,90),(90,140),(140,301)]:tab(f' lane>30 open {a}..{b}',c&(op>=a)&(op<b),*q)
    for a,b in [(0,.2),(.2,.5),(.5,1),(1,3)]:tab(f' lane>30 press {a}..{b}',c&(pr>=a)&(pr<b),*q)
    for a,b in [(-1.1,-.3),(-.3,.3),(.3,1.1)]:tab(f' lane>30 mk<80 side {a}..{b}',c&(mk<80)&(ms>=a)&(ms<b),*q)
    for a,b in [(0,.45),(.45,.62),(.62,1)]:tab(f' lane>30 spa {a}..{b}',c&(sc>=a)&(sc<b),*q)
    for z in (0,1,2):tab(f' mark {z}',mm==z,*q)
if __name__=='__main__':show(old)
