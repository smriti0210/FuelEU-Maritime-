import React, { useEffect, useState } from 'react';

type Member = { shipId:string; cbBefore:number; cbAfter?:number; selected?:boolean };

export default function Pooling(){
  const [members, setMembers] = useState<Member[]>([]);
  const [year,setYear] = useState(2024);
  const [selected,setSelected] = useState<Record<string,boolean>>({});

  useEffect(()=>{ fetch('/api/routes').then(r=>r.json()).then((routes:any)=>{ setMembers(routes.map((r:any)=>({ shipId:r.routeId, cbBefore: Math.round(((89.3368 - r.ghgIntensity)*(r.fuelConsumption*41000))*100)/100 })); }); },[]);

  function toggle(id:string){ setSelected(s=>({...s,[id]:!s[id]})); }

  function previewPool(){
    const sel = Object.keys(selected).filter(k=>selected[k]);
    const payload = { year, members: sel.map(id=>({ shipId:id, cbBefore: members.find(m=>m.shipId===id)?.cbBefore || 0 })) };
    fetch('/api/pools',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(payload)}).then(r=>r.json()).then(j=>{ if (j.error) return alert(j.error); setMembers(m=>m.map(mm=>{ const mnew = j.members.find((x:any)=>x.shipId===mm.shipId); return mnew ? {...mm, cbAfter: mnew.cbAfter} : mm; })); });
  }

  const total = members.reduce((s,m)=>s + (m.cbAfter ?? m.cbBefore),0);
  return (
    <div>
      <h2>Pooling</h2>
      <div>Year: <input type="number" value={year} onChange={e=>setYear(Number(e.target.value))} /></div>
      <table border={1} cellPadding={6}>
        <thead><tr><th>Select</th><th>Ship</th><th>cbBefore</th><th>cbAfter</th></tr></thead>
        <tbody>
          {members.map(m=>(
            <tr key={m.shipId}>
              <td><input type="checkbox" checked={!!selected[m.shipId]} onChange={()=>toggle(m.shipId)} /></td>
              <td>{m.shipId}</td>
              <td>{m.cbBefore.toFixed(2)}</td>
              <td>{m.cbAfter?.toFixed(2) ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>Pool Sum: <span style={{color: total>=0?'green':'red'}}>{total.toFixed(2)}</span></div>
      <button onClick={previewPool}>Create Pool</button>
    </div>
  );
}
