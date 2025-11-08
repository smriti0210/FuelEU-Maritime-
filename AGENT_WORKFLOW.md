# AI Agent Workflow Log

## Agents Used
- ChatGPT (developer assistant) — for scaffolding prompts and architecture guidance.
- GitHub Copilot (assumed) — inline completions recommended in local IDE.
- Local scripted prompts used to create files here (manual).

## Prompts & Outputs
- Example 1:
  Prompt:
  """Create a TypeScript function to compute compliance balance: (Target - Actual) * energy_in_scope where energy_in_scope = fuel_tons * 41000 MJ/t."""
  Output:
  ```ts
  export function complianceBalance(target:number, actual:number, fuelTons:number){
    return (target - actual) * (fuelTons * 41000);
  }
  ```

- Example 2: Refine greedy pool allocation
  Prompt:
  """Refactor pool allocation to sort surplus->deficit and transfer greedily, ensuring no ship ends with cbAfter < 0 for surplus ships."""
  Output:
  - agent produced a candidate implementation which was inspected and slightly modified to ensure loop ordering and termination.

## Validation / Corrections
All generated code was manually reviewed. Unit tests were written for core math (complianceBalance) and run locally; failing cases were corrected by adjusting sign handling and adding guards.

## Observations
- Agents accelerate boilerplate (package.json, tsconfig, route handlers).
- Agents hallucinated small Prisma types occasionally — verified against spec.
- For domain logic (pooling) agent output required close inspection and tests.

## Best Practices Followed
- Keep prompts focused and single-responsibility.
- Generate small functions/files then test.
- Use CI hooks for tests before merge (recommended).
