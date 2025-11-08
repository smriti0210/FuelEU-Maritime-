import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main(){
  await prisma.route.deleteMany();
  await prisma.route.createMany({
    data: [
      { id: '1', routeId:'R001', vesselType:'Container', fuelType:'HFO', year:2024, ghgIntensity:91.0, fuelConsumption:5000, distance:12000, totalEmissions:4500, isBaseline:true },
      { id: '2', routeId:'R002', vesselType:'BulkCarrier', fuelType:'LNG', year:2024, ghgIntensity:88.0, fuelConsumption:4800, distance:11500, totalEmissions:4200 },
      { id: '3', routeId:'R003', vesselType:'Tanker', fuelType:'MGO', year:2024, ghgIntensity:93.5, fuelConsumption:5100, distance:12500, totalEmissions:4700 },
      { id: '4', routeId:'R004', vesselType:'RoRo', fuelType:'HFO', year:2025, ghgIntensity:89.2, fuelConsumption:4900, distance:11800, totalEmissions:4300 },
      { id: '5', routeId:'R005', vesselType:'Container', fuelType:'LNG', year:2025, ghgIntensity:90.5, fuelConsumption:4950, distance:11900, totalEmissions:4400 }
    ]
  });
  console.log('seeded routes');
}

main().catch(e=>{ console.error(e); process.exit(1); }).finally(()=>prisma.$disconnect());
