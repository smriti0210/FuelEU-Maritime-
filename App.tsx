import React, { useEffect, useState } from 'react';
import Banking from './features/Banking';
import Pooling from './features/Pooling';

type Route = {
  routeId:string; vesselType:string; fuelType:string; year:number; ghgIntensity:number; fuelConsumption:number; distance:number; totalEmissions:number; isBaseline?:boolean;
};

export default function App(){
  const [tab,setTab] = useState<'routes'|'compare'|'banking'|'pooling'>('routes');
  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">FuelEU Maritime — Dashboard</h1>
      <nav className="my-4 space-x-2">
        <button onClick={()=>setTab('routes')}>Routes</button>
        <button onClick={()=>setTab('compare')}>Compare</button>
        <button onClick={()=>setTab('banking')}>Banking</button>
        <button onClick={()=>setTab('pooling')}>Pooling</button>
      </nav>
      <div>
        {tab==='routes' && <RoutesTab/>}
        {tab==='compare' && <CompareTab/>}
        {tab==='banking' && <Banking/>}
        {tab==='pooling' && <Pooling/>}
      </div>
    </div>
  );
}

function RoutesTab(){
  const [data,setData] = useState<Route[]>([]);
  useEffect(()=>{ fetch('/api/routes').then(r=>r.json()).then(setData); },[]);
  return (
    <div>
      <h2 className="text-lg">Routes</h2>
      <table border={1} cellPadding={6}>
        <thead><tr><th>routeId</th><th>vesselType</th><th>fuelType</th><th>year</th><th>ghgIntensity</th><th>fuelConsumption</th><th>distance</th><th>totalEmissions</th><th>baseline</th><th>actions</th></tr></thead>
        <tbody>
          {data.map(r=>(
            <tr key={r.routeId}>
              <td>{r.routeId}</td><td>{r.vesselType}</td><td>{r.fuelType}</td><td>{r.year}</td><td>{r.ghgIntensity}</td><td>{r.fuelConsumption}</td><td>{r.distance}</td><td>{r.totalEmissions}</td><td>{r.isBaseline? '✅':''}</td>
              <td><button onClick={()=>fetch(`/api/routes/${r.routeId}/baseline`,{method:'POST'}).then(()=>location.reload())}>Set Baseline</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompareTab(){
  const [data,setData] = useState<any>(null);
  useEffect(()=>{ fetch('/api/routes/comparison').then(r=>r.json()).then(setData); },[]);
  if (!data) return <div>loading</div>;
  return (
    <div>
      <h2>Compare (target 89.3368 gCO2e/MJ)</h2>
      <div>Baseline: {data.baseline? data.baseline.routeId : 'none'}</div>
      <table border={1} cellPadding={6}>
        <thead><tr><th>routeId</th><th>ghgIntensity</th><th>% diff</th><th>compliant</th></tr></thead>
        <tbody>
          {data.others.map((o:any)=>
            <tr key={o.routeId}><td>{o.routeId}</td><td>{o.ghgIntensity}</td><td>{o.percentDiff?.toFixed(2) ?? '-'}</td><td>{o.compliant? '✅':'❌'}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
