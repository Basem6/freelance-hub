import ProjectsClient from "./ProjectsClient";
async function getProjects() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/projects`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      next: {
        revalidate: 300,
        tags: ["projects"],
      },
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch projects");
  }

  const data = await res.json();

  return data?.data.projects ?? data ?? [];
}

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <ProjectsClient projects={projects} />
  );
}