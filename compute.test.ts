import { complianceBalance, TARGET_INTENSITY } from '../core/application/compute';

test('complianceBalance positive surplus', ()=>{
  const cb = complianceBalance(TARGET_INTENSITY, 80, 100); // target 89.33 - actual 80 -> positive
  expect(cb).toBeGreaterThan(0);
});

test('complianceBalance deficit negative', ()=>{
  const cb = complianceBalance(TARGET_INTENSITY, 95, 100);
  expect(cb).toBeLessThan(0);
});
