export type ProjectStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED";
export type ProjectPriority = "LOW" | "MEDIUM" | "HIGH";
export type ProjectInput = Omit<Project, "id" | "createdAt">;

export interface Project {
  id: number;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
