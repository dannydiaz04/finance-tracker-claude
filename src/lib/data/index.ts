import { mockDataService } from "./mock-data-service";
import type { DataService } from "./data-service";

export function getDataService(): DataService {
  return mockDataService;
}

export type { DataService };
export * from "./types";
