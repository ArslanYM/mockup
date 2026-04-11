"use client";
import { DirectionAwareHover } from "@/components/ui/direction-aware-hover";
import { ProjectType } from "@/type/types";
import axios from "axios";
import { Loader } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

const ProjectList = () => {
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();

  async function getProjectList() {
    setLoading(true);
    try {
      const result = await axios.get("/api/project");
      if (Array.isArray(result.data)) {
        setProjects(result.data);
      } else {
        setProjects([]);
      }
    } catch (err) {
      console.error(err);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      getProjectList();
    }
  }, [user]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 pb-20">
      {!projects || projects.length === 0 ? (
        <></>
      ) : (
        <>
          {" "}
          <div className="flex flex-col justify-center text-center py-20 sm:py-24">
            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl xl:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-neutral-900 to-neutral-500 dark:from-neutral-100 dark:to-neutral-500">
                My Projects
              </h1>
              <p className="mx-auto max-w-[600px] text-muted-foreground text-lg md:text-xl font-medium">
                Continue back from where you had left...
              </p>
            </div>
          </div>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 relative z-10 max-w-7xl mx-auto">
            {loading ? (
              <div className="col-span-full flex flex-col items-center justify-center py-10 gap-3 text-muted-foreground">
                <Loader className="animate-spin size-8" />
                <span className="font-medium animate-pulse">Loading projects...</span>
              </div>
            ) : (
              <>
                {projects.map((project, index) => (
                  <ProjectCard key={index} project={project} />
                ))}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

type Props = {
  project: ProjectType;
};
export function ProjectCard({ project }: Props) {
  return (
    <Link href={"/project" + "/" + project.projectId}>
      <div className="flex items-center justify-center cursor-pointer">
        <DirectionAwareHover imageUrl={project.screenShot as string}>
          <p className="font-bold text-xl">{project.projectName}</p>
          <p className="font-normal text-sm">{project.createdOn}</p>
        </DirectionAwareHover>
      </div>
    </Link>
  );
}
export default ProjectList;
