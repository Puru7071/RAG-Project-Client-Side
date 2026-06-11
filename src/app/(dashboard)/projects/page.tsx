"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

import { ProjectsGrid } from "@/components/projects/ProjectsGrid"
import { CreateProjectModal } from "@/components/projects/CreateProjectModal"
import { LoadingSpinner } from "@/components/ui/LoadingSpinner"
import { apiClient } from "@/lib/api"
import {
  CreateProjectPayload,
  Project,
  ProjectResponse,
  ProjectsListResponse,
  ViewMode,
} from "@/lib/types"

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  return String(error)
}

function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState<string>("")
  const [viewMode, setViewMode] = useState<ViewMode>("grid")

  const [showCreateModal, setShowCreateModal] = useState<boolean>(false)
  const [isCreating, setIsCreating] = useState<boolean>(false)

  const { getToken, userId } = useAuth()
  const router = useRouter()

  const loadProjects = async (): Promise<void> => {
    try {
      setLoading(true)
      const token = await getToken()
      const result = (await apiClient.get("/api/projects", token)) as ProjectsListResponse

      setProjects(result.data ?? [])
    } catch (err: unknown) {
      console.error(`Error in loading projects: ${getErrorMessage(err)}`)
      toast.error("Failed to load Projects")
    } finally {
      setLoading(false)
      setError(null)
    }
  }

  const handleCreateProject = async (name: string, description: string): Promise<void> => {
    try {
      setIsCreating(true)
      setError(null)

      const token = await getToken()
      const payload: CreateProjectPayload = { name, description }
      const result = (await apiClient.post("/api/projects", payload, token)) as ProjectResponse

      if (result.data) {
        setProjects((prev) => [result.data, ...prev])
      }

      setShowCreateModal(false)
      toast.success("Project Created Successfully!")
    } catch (err: unknown) {
      console.error("Error in creating project: ", getErrorMessage(err))
      toast.error("Failed to create project.")
    } finally {
      setIsCreating(false)
      setError(null)
    }
  }

  const handleDeleteProject = async (projectId: string): Promise<void> => {
    try {
      setError(null)
      const token = await getToken()

      await apiClient.delete(`/api/projects/${projectId}`, token)

      setProjects((prev) => prev.filter((project) => project.id !== projectId))
      toast.success("Project Deleted Successfully.")
    } catch (err: unknown) {
      console.error(`Error in deleting project: ${getErrorMessage(err)}`)
      toast.error("Failed to delete Project")
    }
  }

  const handleProjectClick = (projectId: string): void => {
    router.push(`/projects/${projectId}`)
  }

  const handleOpenModal = (): void => {
    setShowCreateModal(true)
  }

  const handleCloseModal = (): void => {
    setShowCreateModal(false)
  }

  useEffect(() => {
    if (userId) {
      void loadProjects()
    }
  }, [userId])

  const query = searchQuery.toLowerCase()
  const filteredProjects = projects.filter(
    (project) =>
      project.name.toLowerCase().includes(query) ||
      project.description?.toLowerCase().includes(query)
  )

  if (loading) {
    return <LoadingSpinner message="Loading Projects..." />
  }

  return (
    <>
      <ProjectsGrid
        projects={filteredProjects}
        loading={loading}
        error={error}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onProjectClick={handleProjectClick}
        onCreateProject={handleOpenModal}
        onDeleteProject={handleDeleteProject}
      />
      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={handleCloseModal}
        onCreateProject={handleCreateProject}
        isLoading={isCreating}
      />
    </>
  )
}

export default ProjectsPage
