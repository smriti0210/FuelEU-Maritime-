import express from 'express';
import cors from 'cors';
import routes from '../adapters/inbound/http/routes';
import { execSync } from 'child_process';

const app = express();
app.use(cors());
app.use(express.json());

if (process.env.DATABASE_URL){
  try{
    console.log('DATABASE_URL present, running prisma generate...');
    execSync('npx prisma generate', { stdio: 'inherit' });
  }catch(e){ console.warn('prisma generate failed', e); }
}

app.use('/api', routes);

const port = process.env.PORT || 4000;
app.listen(port, ()=>console.log(`Server listening on ${port}`));
