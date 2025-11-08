import { complianceBalance, TARGET_INTENSITY } from './compute';

export interface PoolMember {
  shipId: string;
  cbBefore: number;
}

export function createPool(members: PoolMember[]) {
  // greedy allocation: sort desc by cb (surplus first)
  const total = members.reduce((s,m)=>s+m.cbBefore,0);
  if (total < 0) throw new Error('Total CB negative, cannot create pool');

  // Simple greedy: surplus applied to deficits
  const sorted = [...members].sort((a,b)=>b.cbBefore - a.cbBefore);
  const results = sorted.map(m => ({...m, cbAfter: m.cbBefore}));

  // apply surplus to deficits
  for (let i=0;i<results.length;i++){
    if (results[i].cbAfter <= 0) continue;
    let surplus = results[i].cbAfter;
    for (let j=results.length-1;j>=0 && surplus>0;j--){
      if (results[j].cbAfter >=0) continue;
      const need = Math.abs(results[j].cbAfter);
      const transfer = Math.min(surplus, need);
      results[i].cbAfter -= transfer;
      results[j].cbAfter += transfer;
      surplus -= transfer;
    }
  }
  return results;
}
