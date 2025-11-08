import { getPrisma } from './prismaClient';
import { Route } from '../../core/domain/models';
import { v4 as uuidv4 } from 'uuid';

const hasDb = !!process.env.DATABASE_URL;

export async function listRoutes(): Promise<Route[]> {
  if (!hasDb) return inMemoryList();
  const prisma = getPrisma();
  const rows = await prisma.route.findMany();
  return rows.map(r => ({ id: r.id, routeId: r.routeId, vesselType: r.vesselType, fuelType: r.fuelType, year: r.year, ghgIntensity: r.ghgIntensity, fuelConsumption: r.fuelConsumption, distance: r.distance, totalEmissions: r.totalEmissions, isBaseline: r.isBaseline }));
}

export async function setBaseline(routeId:string): Promise<Route | null> {
  if (!hasDb) return inMemorySetBaseline(routeId);
  const prisma = getPrisma();
  const target = await prisma.route.findUnique({ where: { routeId }});
  if (!target) return null;
  // unset other baselines same year
  await prisma.route.updateMany({ where: { year: target.year }, data: { isBaseline: false }});
  const updated = await prisma.route.update({ where: { routeId }, data: { isBaseline: true }});
  return { id: updated.id, routeId: updated.routeId, vesselType: updated.vesselType, fuelType: updated.fuelType, year: updated.year, ghgIntensity: updated.ghgIntensity, fuelConsumption: updated.fuelConsumption, distance: updated.distance, totalEmissions: updated.totalEmissions, isBaseline: updated.isBaseline };
}

// Simple in-memory fallback (kept from previous scaffold)
let inMemoryStore: Route[] = [
  { id: '1', routeId:'R001', vesselType:'Container', fuelType:'HFO', year:2024, ghgIntensity:91.0, fuelConsumption:5000, distance:12000, totalEmissions:4500, isBaseline:true },
  { id: '2', routeId:'R002', vesselType:'BulkCarrier', fuelType:'LNG', year:2024, ghgIntensity:88.0, fuelConsumption:4800, distance:11500, totalEmissions:4200, isBaseline:false },
  { id: '3', routeId:'R003', vesselType:'Tanker', fuelType:'MGO', year:2024, ghgIntensity:93.5, fuelConsumption:5100, distance:12500, totalEmissions:4700, isBaseline:false },
  { id: '4', routeId:'R004', vesselType:'RoRo', fuelType:'HFO', year:2025, ghgIntensity:89.2, fuelConsumption:4900, distance:11800, totalEmissions:4300, isBaseline:false },
  { id: '5', routeId:'R005', vesselType:'Container', fuelType:'LNG', year:2025, ghgIntensity:90.5, fuelConsumption:4950, distance:11900, totalEmissions:4400, isBaseline:false }
];

function inMemoryList(){ return inMemoryStore; }
function inMemorySetBaseline(routeId:string){
  const r = inMemoryStore.find(x=>x.routeId===routeId);
  if (!r) return null;
  inMemoryStore.forEach(x=>{ if (x.year===r.year) x.isBaseline=false; });
  r.isBaseline = true;
  return r;
}
