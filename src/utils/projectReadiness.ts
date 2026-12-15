import { WebsiteProjectMeta } from '../types/project';
import { SchoolDatabase } from '../types/school';
import {
  ActionPlanTask,
  evaluateEssentialActionPlan
} from './actionPlanEngine';
import {
  loadProjectDatabaseAsync,
  loadProjectDatabaseSync
} from './projectStorage';

export interface ProjectReadinessSummary {
  completedCount: number;
  totalCount: number;
  percentage: number;
  isAllComplete: boolean;
  nextTask: ActionPlanTask | null;
}

export function evaluateProjectReadinessSync(
  projects: WebsiteProjectMeta[],
  activeProjectId: string,
  activeData: SchoolDatabase
): Record<string, ProjectReadinessSummary> {
  const result: Record<string, ProjectReadinessSummary> = {};

  for (const proj of projects) {
    const db =
      proj.id === activeProjectId
        ? activeData
        : loadProjectDatabaseSync(proj.id);

    if (db) {
      const plan = evaluateEssentialActionPlan(db);
      result[proj.id] = {
        completedCount: plan.completedCount,
        totalCount: plan.totalCount,
        percentage: plan.percentage,
        isAllComplete: plan.isAllComplete,
        nextTask: plan.nextTask
      };
    }
  }

  return result;
}

export async function hydrateMissingProjectReadiness(
  projects: WebsiteProjectMeta[],
  existing: Record<string, ProjectReadinessSummary>
): Promise<Record<string, ProjectReadinessSummary>> {
  const missing = projects.filter((p) => !existing[p.id]);
  if (missing.length === 0) return {};

  const updates: Record<string, ProjectReadinessSummary> = {};

  await Promise.all(
    missing.map(async (proj) => {
      try {
        const db = await loadProjectDatabaseAsync(proj.id);
        if (db) {
          const plan = evaluateEssentialActionPlan(db);
          updates[proj.id] = {
            completedCount: plan.completedCount,
            totalCount: plan.totalCount,
            percentage: plan.percentage,
            isAllComplete: plan.isAllComplete,
            nextTask: plan.nextTask
          };
        }
      } catch {
        // ignore individual load error
      }
    })
  );

  return updates;
}
