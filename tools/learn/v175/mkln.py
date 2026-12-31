# 라인 지시가 건드리는 세 곳을 따로 켜는 엔진 사본: lS 팀 전체 높이, lL 수비수 줄 높이, lF 줄 맞추는 선
import sys
s=open(sys.argv[1]).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r('.1+((line-1)*.1+','.1+(((T.lS??line)-1)*.1+')
r('let L=[Math.min(.1+.25*bu,.29),.1+.38*bu,.1+.5*bu][line];if(line===1&&','const lL=T.lL??line;let L=[Math.min(.1+.25*bu,.29),.1+.38*bu,.1+.5*bu][lL];if(lL===1&&')
r('const fl=(T.line===0?','const fl=((T.lF??T.line)===0?')
open(sys.argv[2],'w').write(s)
