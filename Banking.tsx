import React, { useEffect, useState } from 'react';

export default function Banking(){
  const [shipId, setShipId] = useState('R001');
  const [year, setYear] = useState(2024);
  const [cb, setCb] = useState<number|null>(null);
  const [banked, setBanked] = useState<number>(0);
  const [amount, setAmount] = useState<number>(0);
  useEffect(()=>{ fetch(`/api/compliance/adjusted-cb?shipId=${shipId}&year=${year}`).then(r=>r.json()).then(d=>{ setCb(d.cb_before); }); fetch(`/api/banking/records?shipId=${shipId}&year=${year}`).then(r=>r.json()).then(d=>{ const sum=d.reduce?d.reduce((s:any,i:any)=>s+i.amount,0):0; setBanked(sum); }); },[shipId,year]);
  async function bank(){
    await fetch('/api/banking/bank',{method:'POST', headers: {'content-type':'application/json'}, body: JSON.stringify({ shipId, year, amount })});
    setAmount(0);
    const recs = await fetch(`/api/banking/records?shipId=${shipId}&year=${year}`).then(r=>r.json());
    const sum = recs.reduce?recs.reduce((s:any,i:any)=>s+(i.amount||i.amountGco2eq||0),0):0;
    setBanked(sum);
    alert('banked');
  }
  async function apply(){
    const res = await fetch('/api/banking/apply',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ shipId, year, amount })});
    const json = await res.json();
    if (!res.ok) return alert(json.error||'error');
    alert('applied');
    setAmount(0);
    const recs = await fetch(`/api/banking/records?shipId=${shipId}&year=${year}`).then(r=>r.json());
    const sum = recs.reduce?recs.reduce((s:any,i:any)=>s+(i.amount||i.amountGco2eq||0),0):0;
    setBanked(sum);
  }
  return (
    <div>
      <h2>Banking</h2>
      <div>
        <label>Ship: <input value={shipId} onChange={e=>setShipId(e.target.value)} /></label>
        <label>Year: <input type="number" value={year} onChange={e=>setYear(Number(e.target.value))} /></label>
      </div>
      <div>CB Before: {cb?.toFixed(2)}</div>
      <div>Available Banked: {banked}</div>
      <div>
        <input type="number" value={amount} onChange={e=>setAmount(Number(e.target.value))} />
        <button onClick={bank} disabled={amount<=0}>Bank</button>
        <button onClick={apply} disabled={amount<=0 || amount>banked}>Apply</button>
      </div>
    </div>
  );
}
