import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { computeForRoute } from '../../core/application/compute';
import { createPool } from '../../core/application/pooling';
import * as repo from '../../adapters/outbound/prismaRepo';

const router = express.Router();

router.get('/routes', async (req,res)=>{
  try{
    const { vesselType, fuelType, year } = req.query as any;
    let data = await repo.listRoutes();
    if (vesselType) data = data.filter(d=>d.vesselType === vesselType);
    if (fuelType) data = data.filter(d=>d.fuelType === fuelType);
    if (year) data = data.filter(d=>String(d.year) === String(year));
    res.json(data);
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

router.post('/routes/:id/baseline', async (req,res)=>{
  try{
    const id = req.params.id;
    const r = await repo.setBaseline(id);
    if (!r) return res.status(404).json({error:'not found'});
    res.json({ok:true, route:r});
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

router.get('/routes/comparison', async (req,res)=>{
  try{
    const data = await repo.listRoutes();
    const baseline = data.find(x=>x.isBaseline) || null;
    const others = data.filter(x=>!x.isBaseline);
    const result = { baseline, others: others.map(o=>{
      const percentDiff = baseline ? ((o.ghgIntensity / baseline.ghgIntensity) -1)*100 : null;
      const compliant = baseline ? (o.ghgIntensity <= 89.3368) : null;
      return {...o, percentDiff, compliant};
    })};
    res.json(result);
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

// Compliance routes (compute CB)
router.get('/compliance/cb', async (req,res)=>{
  try{
    const { shipId, year } = req.query as any;
    const data = await repo.listRoutes();
    const r = data.find(x=>x.routeId === shipId);
    if (!r) return res.status(404).json({error:'not found'});
    const computed = computeForRoute(r);
    res.json({ shipId: r.routeId, year: r.year, cb: computed.cb });
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

// Adjusted CB (for pooling/banking simplified)
router.get('/compliance/adjusted-cb', async (req,res)=>{
  try{
    const { shipId, year } = req.query as any;
    const data = await repo.listRoutes();
    const r = data.find(x=>x.routeId === shipId);
    if (!r) return res.status(404).json({error:'not found'});
    const computed = computeForRoute(r);
    res.json({ shipId: r.routeId, year: r.year, cb_before: computed.cb, cb_after: computed.cb });
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

// Banking endpoints using simple DB-like store in memory or use Prisma if available
import { getPrisma } from '../../adapters/outbound/prismaClient';
const hasDb = !!process.env.DATABASE_URL;

router.get('/banking/records', async (req,res)=>{
  try{
    const { shipId, year } = req.query as any;
    if (!hasDb){
      const recs = bankStore.filter(b=>b.shipId===shipId && String(b.year)===String(year));
      return res.json(recs);
    }
    const prisma = getPrisma();
    const recs = await prisma.bankEntry.findMany({ where: { shipId, year: Number(year) }});
    res.json(recs);
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

const bankStore: any[] = [];

router.post('/banking/bank', async (req,res)=>{
  try{
    const { shipId, year, amount } = req.body;
    if (!amount || amount<=0) return res.status(400).json({error:'amount must be positive'});
    if (!hasDb){
      bankStore.push({ id: uuidv4(), shipId, year, amount });
      return res.json({ ok:true });
    }
    const prisma = getPrisma();
    const created = await prisma.bankEntry.create({ data: { id: uuidv4(), shipId, year: Number(year), amountGco2eq: Number(amount) }});
    res.json({ ok:true, created });
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

router.post('/banking/apply', async (req,res)=>{
  try{
    const { shipId, year, amount } = req.body;
    if (!amount || amount<=0) return res.status(400).json({error:'amount must be positive'});
    if (!hasDb){
      const available = bankStore.filter(b=>b.shipId===shipId && String(b.year)===String(year)).reduce((s,b)=>s+b.amount,0);
      if (amount > available) return res.status(400).json({error:'amount exceeds available banked'});
      let remaining = amount;
      for (const b of bankStore){
        if (b.shipId===shipId && String(b.year)===String(year) && remaining>0){
          const take = Math.min(remaining, b.amount);
          b.amount -= take;
          remaining -= take;
        }
      }
      return res.json({ ok:true, applied: amount });
    }
    const prisma = getPrisma();
    const recs = await prisma.bankEntry.findMany({ where: { shipId, year: Number(year), amountGco2eq: { gt: 0 }}, orderBy: { id: 'asc' }});
    const available = recs.reduce((s,r)=>s + r.amountGco2eq, 0);
    if (amount > available) return res.status(400).json({error:'amount exceeds available banked'});
    let remaining = amount;
    for (const r of recs){
      if (remaining<=0) break;
      const take = Math.min(remaining, r.amountGco2eq);
      await prisma.bankEntry.update({ where: { id: r.id }, data: { amountGco2eq: r.amountGco2eq - take }});
      remaining -= take;
    }
    res.json({ ok:true, applied: amount });
  }catch(e:any){ res.status(500).json({error: e.message}); }
});

// Pools - store via prisma if available
router.post('/pools', async (req,res)=>{
  try{
    const { year, members } = req.body as any;
    if (!Array.isArray(members) || members.length===0) return res.status(400).json({ error: 'members required' });
    // validate sum >= 0
    const total = members.reduce((s:any,m:any)=>s + Number(m.cbBefore), 0);
    if (total < 0) return res.status(400).json({ error: 'Total CB negative, cannot create pool' });
    // apply pooling algorithm from core
    const mapped = members.map((m:any)=>({ shipId: m.shipId, cbBefore: Number(m.cbBefore) }));
    const out = createPool(mapped);
    if (!hasDb){
      const pool = { id: uuidv4(), year, createdAt: new Date().toISOString() };
      return res.json({ year, pool, members: out });
    }
    const prisma = getPrisma();
    const pool = await prisma.pool.create({ data: { id: uuidv4(), year: Number(year) }});
    for (const m of out){
      await prisma.poolMember.create({ data: { id: uuidv4(), poolId: pool.id, shipId: m.shipId, cbBefore: m.cbBefore, cbAfter: m.cbAfter }});
    }
    const membersDb = await prisma.poolMember.findMany({ where: { poolId: pool.id }});
    res.json({ year, pool, members: membersDb });
  }catch(e:any){ res.status(400).json({error: e.message}); }
});

export default router;
