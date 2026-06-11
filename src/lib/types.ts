export interface Project {
  id: string
  name: string
  description?: string
  created_at: string
  clerk_id?: string
}

export type ViewMode = "grid" | "list"

export interface CreateProjectPayload {
  name: string
  description: string
}

export interface ProjectsListResponse {
  message: string
  data: Project[]
}

export interface ProjectResponse {
  message: string
  data: Project
}
 