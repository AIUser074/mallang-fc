s=open('/home/claude/work/v175/base.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
r('[.25,.6,.95][T.pas|0]','[.25,.6,.95][(T.pG??T.pas)|0]')
r('(T.pas===0?1.4:1)','((T.pC??T.pas)===0?1.4:1)')
r('T.pas===2&&p.pos!=="df"','(T.pC??T.pas)===2&&p.pos!=="df"')
r('PS=cPI(p,"ps",T.pas)','PS=cPI(p,"ps",T.pB??T.pas)')
r('[T.pas??1]','[(T.pA??T.pas)??1]')
r('const pas=T.pas|0','const pas=(T.pE??T.pas)|0')
r('(T.pas===0&&dc<380','((T.pE??T.pas)===0&&dc<380')
open('/home/claude/work/v175/ch.js','w').write(s)
