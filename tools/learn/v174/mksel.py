# 빌드업 지시 = '어떤 패스를 고를지'만 (패스할지 말지는 원래 가치로)
import sys
src,out,flag=sys.argv[1:4]
s=open(src).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r('      if(PS===0&&k==="g"&&prog>-.08)sc+=.2;','      const S1=SEL?0:1;let sty=0;/* the build-up instruction says WHICH pass he prefers; whether he passes at all is weighed on what the pass is worth */if(PS===0&&k==="g"&&prog>-.08){sc+=.2*S1;sty+=.2}')
r('if(PS===2&&k!=="g")sc+=.15;','if(PS===2&&k!=="g"){sc+=.15*S1;sty+=.15}')
r('+(PS===2?.12:0)+(T.tempo===2?.06:0)','+(PS===2?(sty-=.12,.12*S1):0)+(T.tempo===2?.06:0)')
r('if(PS===0)sc+=(l<380?(prog>-.08||prs>.5?.35:.08):0)-(l>520?.55:0);if(PS===2&&own2)sc+=prog*.5-(prog<.1?.15:0)+(l>550&&prog>.5&&lane>60?.4:0)-(l<300?.1:0);',
  '{const y=PS===0?(l<380?(prog>-.08||prs>.5?.35:.08):0)-(l>520?.55:0):PS===2&&own2?prog*.5-(prog<.1?.15:0)+(l>550&&prog>.5&&lane>60?.4:0)-(l<300?.1:0):0;sc+=y*S1;sty+=y}')
r('if(!best||sc>best.sc)best={x:tg.x,y:tg.y,k,sc,q,','if(!best||(SEL?sc+sty>best.sc+(best.sty||0):sc>best.sc))best={x:tg.x,y:tg.y,k,sc,sty,q,')
r('if(PS===2)th.sc+=.2;','if(PS===2){if(SEL)th.sty=.2;else th.sc+=.2}')
r('if(!best||th.sc>best.sc)best=th}','if(!best||(SEL?th.sc+(th.sty||0)>best.sc+(best.sty||0):th.sc>best.sc))best=th}')
i=s.index('function _cmBestPass(p,safe){'); s=s[:i]+s[i:].replace('let best=null;','const SEL=%s;let best=null;'%flag,1)
open(out,'w').write(s)
