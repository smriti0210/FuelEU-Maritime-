import request from 'supertest';
import express from 'express';
import routes from '../adapters/inbound/http/routes';

const app = express();
app.use(express.json());
app.use('/api', routes);

describe('Routes API', ()=>{
  test('GET /api/routes returns list', async ()=>{
    const res = await request(app).get('/api/routes');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('POST /api/routes/R002/baseline sets baseline', async ()=>{
    const res = await request(app).post('/api/routes/R002/baseline');
    expect(res.status).toBe(200);
    expect(res.body.route).toBeDefined();
    expect(res.body.route.isBaseline).toBe(true);
  });

  test('GET /api/routes/comparison returns baseline and others', async ()=>{
    const res = await request(app).get('/api/routes/comparison');
    expect(res.status).toBe(200);
    expect(res.body.baseline).toBeDefined();
    expect(Array.isArray(res.body.others)).toBe(true);
  });
});
