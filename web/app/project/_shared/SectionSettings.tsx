"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoaderFive } from "@/components/ui/loader";
import { Textarea } from "@/components/ui/textarea";
import { RefreshDataContext } from "@/context/RefreshDataContext";
import { SettingContext } from "@/context/SettingContext";
import { THEME_NAME_LIST, THEMES } from "@/data/Themes";
import { ProjectType } from "@/type/types";
import { useAuth } from "@clerk/nextjs";
import axios from "axios";
import { Camera, Loader, Share, Sparkles } from "lucide-react";
import React, { useContext, useEffect, useState } from "react";
import { toast } from "sonner";

type Props = {
  projectDetail: ProjectType | undefined;
  screenDescription?: string | undefined;
  takeScreenshot?: any;
};
function SectionSettings({
  projectDetail,
  screenDescription,
  takeScreenshot,
}: Props) {
  const [selectedTheme, setSelectedTheme] = useState("");
  const [projectName, setProjectName] = useState("");
  const [userNewScreenInput, setuserNewScreenInput] = useState("");
  const { settingDetail, setSettingDetail } = useContext(SettingContext);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("Loading...");
  const { refreshData, setRefreshData } = useContext(RefreshDataContext);
  const { has } = useAuth();
  const hasPremiumAccess = has && has({ plan: "unlimited" });

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions, react-hooks/set-state-in-effect
    projectDetail && setProjectName(projectDetail?.projectName);
    setSelectedTheme(projectDetail?.theme as string);
  }, [projectDetail]);

  function onSelectTheme(theme: string) {
    setSelectedTheme(theme);
    setSettingDetail((prev: any) => ({
      ...prev,
      theme: theme,
    }));
  }

  async function GenerateNewScreen() {
    setLoading(true);
    if (!hasPremiumAccess) {
      toast.error("Limited feature for paid users only");
    }
    try   {
      const result = await axios.post("/api/generate-config", {
        userInput: userNewScreenInput,
        projectId: projectDetail?.projectId,
        deviceType: projectDetail?.device,
        projectName: projectDetail?.projectName,
        theme: projectDetail?.theme,
        oldScreenDescription: screenDescription,
      });

      setRefreshData({ method: "screenConfig", date: Date.now() });
      setLoading(false);
    } catch (error) {
      toast.error("Error generating the screen, try again...");
      setLoading(false);
    }
  }

  return (
    <>
      <div className="w-full md:w-[320px] h-auto md:h-full overflow-y-auto bg-white/50 dark:bg-black/50 backdrop-blur-md border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800 p-5 flex flex-col custom-scrollbar">
        <h2 className="font-semibold text-lg md:text-xl tracking-tight">Project Settings</h2>
        {loading && <LoaderFive text={loadingMsg} />}
        
        <div className="mt-6 flex pl-1 flex-col gap-5 flex-1">
          <div>
            <h2 className="text-sm font-medium mb-1.5 text-neutral-600 dark:text-neutral-400">Project Name</h2>
            <Input
              value={projectName || ""}
              onChange={(e) => {
                setProjectName(e.target.value);
                setSettingDetail((prev: any) => ({
                  ...prev,
                  projectName: e.target.value,
                }));
              }}
              placeholder="Project Name"
              className="bg-white/50 dark:bg-neutral-900/50 shadow-sm transition-all focus:ring-2 focus:ring-blue-500 rounded-xl"
            />
          </div>

          <div>
            <h2 className="text-sm font-medium mb-1.5 text-neutral-600 dark:text-neutral-400">Generate New Screen</h2>
            <Textarea
              onChange={(e) => setuserNewScreenInput(e.target.value)}
              placeholder="Enter Prompt To Generate New Screen.."
              className="min-h-[80px] bg-white/50 dark:bg-neutral-900/50 resize-none shadow-sm transition-all focus:ring-2 focus:ring-blue-500 rounded-xl"
            />
            <Button
              disabled={loading}
              onClick={() => GenerateNewScreen()}
              size={"default"}
              className="mt-3 w-full cursor-pointer rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-all"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin mr-2 size-4" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 size-4" /> Generate With Prompt
                </>
              )}
            </Button>
          </div>

          <div>
            <h2 className="text-sm font-medium mb-1.5 text-neutral-600 dark:text-neutral-400">Themes</h2>
            <div className="h-[220px] md:h-auto md:flex-1 overflow-y-auto pr-2 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 p-1">
              <div className="grid grid-cols-2 gap-2">
                {THEME_NAME_LIST.map((theme, index) => {
                  return (
                    <div
                      onClick={() => onSelectTheme(theme)}
                      key={index}
                      className={`${
                        theme == selectedTheme
                          ? `border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-sm ring-1 ring-blue-500/50`
                          : `border-transparent bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800`
                      } border rounded-lg p-2.5 cursor-pointer transition-all active:scale-95 group relative`}
                    >
                      <h2 className="text-xs font-semibold uppercase tracking-wider mb-2 text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300">
                        {theme}
                      </h2>
                      <div className="flex flex-row gap-1.5 h-3">
                        <div className="h-3 w-full rounded-sm" style={{ background: THEMES[theme].primary }} />
                        <div className="h-3 w-full rounded-sm" style={{ background: THEMES[theme].secondary }} />
                        <div className="h-3 w-full rounded-sm" style={{ background: THEMES[theme].background }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex gap-3 pb-8 md:pb-0">
          <Button
            onClick={() => takeScreenshot()}
            size={"default"}
            variant={"outline"}
            className="flex-1 cursor-pointer rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 shadow-sm"
          >
            <Camera className="mr-2 size-4" /> Snapshot
          </Button>
          <Button
            variant={"outline"}
            size={"default"}
            className="flex-1 cursor-pointer rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 shadow-sm"
          >
            <Share className="mr-2 size-4" /> Share
          </Button>
        </div>
      </div>
    </>
  );
}

export default SectionSettings;
