import { Route } from '../domain/models';

export interface RouteRepository {
  list(): Promise<Route[]>;
  findById(id:string): Promise<Route|null>;
  setBaseline(routeId:string): Promise<void>;
  listComparison(): Promise<{ baseline: Route|null, others: Route[] }>;
}
