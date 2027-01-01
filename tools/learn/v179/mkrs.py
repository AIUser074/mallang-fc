"""재시작 때 압박 값을 따로 주는 엔진 사본: python3 mkrs.py career_match.js out.js (지시 pR 받으러 온 상대를 따라붙는 높이 · pG 상대 골킥 때 블록)"""
import sys
s=open(sys.argv[1]).read()
def R(a,b):
    global s
    assert s.count(a)==1,a;s=s.replace(a,b)
R('cL3([.5,.67,1.01],DT.press??1,.42)','cL3([.5,.67,1.01],DT.pR??DT.press??1,.42)')
R('M.rs.t!==t&&(T.press??1)<2)','M.rs.t!==t&&(T.pG??T.press??1)<2)')
R('((T.press??1)<0?.42:(T.press??1)<1?.5:.67)','((T.pG??T.press??1)<0?.42:(T.pG??T.press??1)<1?.5:.67)')
open(sys.argv[2],'w').write(s)
