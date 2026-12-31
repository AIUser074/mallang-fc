import json,sys,glob,collections
for d in sys.argv[1:]:
  R=[m for f in sorted(glob.glob(d+'/p*.json')) for m in json.load(open(f))]
  P=collections.defaultdict(list);H=collections.defaultdict(list);g=0;dr=0
  for a,b in R:
    pa=3 if a['gf']>a['ga'] else 1 if a['gf']==a['ga'] else 0;pb=3 if pa==0 else 1 if pa==1 else 0
    P[a['tac']].append(pa);P[b['tac']].append(pb);H[(a['tac'],b['tac'])].append(pa);H[(b['tac'],a['tac'])].append(pb);g+=a['gf']+a['ga'];dr+=pa==1
  avg={k:sum(v)/len(v) for k,v in P.items()};ks=sorted(avg,key=lambda k:-avg[k])
  print(d,len(R),"골/경기 %.2f 무 %.0f%%"%(g/len(R),dr/len(R)*100))
  print("  "+" · ".join("%s %.2f"%(k,avg[k]) for k in ks),"격차 %.2f"%(avg[ks[0]]-avg[ks[-1]]))
  best=set()
  for o in ks:
    m=max((sum(H[(k,o)])/len(H[(k,o)]),k) for k in ks if k!=o and H[(k,o)]);best.add(m[1])
  print("  최선 대응 %d종"%len(best))
