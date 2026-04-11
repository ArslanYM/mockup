"use client";

import Image from "next/image";
import { Loader, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/theme/mode-toggle";
import { useContext, useState } from "react";
import { SettingContext } from "@/context/SettingContext";
import axios from "axios";
import { toast } from "sonner";

export function ProjectHeader({}) {
  const { settingDetail, setSettingDetail } = useContext(SettingContext);
  const [loading, setLoading] = useState(false);

  const saveChanges = async () => {
    try {
      setLoading(true);
      const result = await axios.put("/api/project", {
        theme: settingDetail.theme,
        projectId: settingDetail.projectId,
        projectName: settingDetail.projectName,
      });

      console.log(result);
      setLoading(false);
      toast.success("Setting Saved!");
    } catch (error) {
      setLoading(false);
      toast.error("Internal Server Error");
    }
  };
  return (
    <header className="border-b bg-background ">
      <nav className="container mx-auto flex h-16 items-center justify-between px-4">
        <a href={"/"} className="flex items-center gap-2">
          <Image
            src={"/logo.png"}
            alt={"Mockup Arrow Logo"}
            width={32}
            height={32}
            className="size-8 dark:invert"
          />
          <span className="mr-6 text-xl font-semibold">{"Mockup"}</span>
        </a>

        <div className="flex items-center gap-3">
          <ModeToggle />
          <Button
            disabled={loading}
            className="cursor-pointer shadow-sm rounded-full bg-blue-600 hover:bg-blue-700"
            onClick={saveChanges}
            size="sm"
          >
            {loading ? (
              <>
                <Loader className="animate-spin size-4 mr-1.5" /> <span className="hidden sm:inline">Saving...</span>
              </>
            ) : (
              <>
                <Save className="size-4 mr-1.5" />
                <span>Save</span>
              </>
            )}
          </Button>
        </div>
      </nav>
    </header>
  );
}
