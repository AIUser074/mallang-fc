import re,json,sys,subprocess
v=sys.argv[1];D=f'/home/claude/work/cal/r{v}'
X=sum([json.load(open(f'{D}/p{k}.json')) for k in range(4)],[])
for f in (f'{D}/data.json','/home/claude/work/cal/data.json'): json.dump(X,open(f,'w'))
A=subprocess.run(['python3','/home/claude/work/cal/ana.py','data.json'],cwd='/home/claude/work/cal',capture_output=True,text=True).stdout
Q=subprocess.run(['python3','/home/claude/work/cal/qf.py',f'r{v}/data.json'],cwd='/home/claude/work/cal',capture_output=True,text=True).stdout
open(f'{D}/ana.txt','w').write(A);open(f'{D}/qf.txt','w').write(Q);L=Q.splitlines()
P='/home/claude/mallang-fc/js/season.js';s=open(P).read()
def sub(p,r):
    global s
    s,n=re.subn(p,lambda m:r,s,count=1);assert n==1,p
g,a,b=re.search(r'goals/team ([\d.]+)\s+fit a=(-?[\d.]+) b\(d\)=(-?[\d.]+)',A).groups();dr=re.search(r'draws (\d+)%',A)[1]
sub(r'const QS=\{a:[^,]*,b:[^,]*,home:0\};/\*.*?\*/',f'const QS={{a:{a},b:{b},home:0}};/* fitted on 640 engine matches with real world line-ups (v{v}): {2*float(g):.2f} goals a game, {dr}% draws */')
T=','.join('%s:[%s,%s]'%((k,)+re.search(rf'team {k} mean \S+\s+a=(\S+) b=(\S+)',A).groups()) for k in ['sh','kp','tk','it','dr','sv'])
q=re.search(r'ast/goal ([\d.]+)',A)[1];sub(r'S_QT=\{.*?\},S_QAST=[\d.]+',f'S_QT={{{T}}},S_QAST={round(float(q),2)}')
m=re.match(r'fw/90 ([\d.]+) (\{.*\})',L[0]);fw=m[1];w=eval(m[2])
sub(r'g:\{df:[^}]*\}/\*.*?\*/',f"g:{{df:{w['df']},cm:{w['cm']},dm:{w['cm']},wg:{w['wg']},am:{w['am']},fw:1}}/* v{v}: engine goals per 90 by slot (fw {fw}), 6-minute matches, starters and subs alike */")
sub(r'const S_QF=\{.*\};',f'const S_QF={L[2]};');sub(r'/0\.\d+/\(S_QW',f'/{fw}/(S_QW')
open(P,'w').write(s);print(g,a,b,dr,q,fw,T)
