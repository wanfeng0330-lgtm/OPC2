import { mockProjects } from "@/lib/mock/data"
import { ProjectDetailContent } from "@/components/projects/project-detail-content"

export function generateStaticParams() {
  return mockProjects.map((project) => ({
    id: project.id,
  }))
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // For static export, we need to unwrap params synchronously in the client component
  // The params are passed as a promise in Next.js 15+, but generateStaticParams ensures
  // all IDs are pre-rendered, so we pass the id to the client component
  return <ProjectDetailWrapper params={params} />
}

// Async wrapper to unwrap params promise
async function ProjectDetailWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ProjectDetailContent id={id} />
}
