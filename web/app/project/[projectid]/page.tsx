"use client";
import React, { useContext, useEffect } from "react";
import { ProjectHeader } from "../_shared/ProjectHeader";
import SectionSettings from "../_shared/SectionSettings";
import axios from "axios";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ProjectType, ScreenConfigType } from "@/type/types";
import { LoaderFive } from "@/components/ui/loader";
import Canvas from "../_shared/Canvas";
import { Loader } from "lucide-react";
import { SettingContext } from "@/context/SettingContext";
import { RefreshDataContext } from "@/context/RefreshDataContext";

const ProjectCanvasPlayground = () => {
  const [loading, setLoading] = useState(false);
  const { projectid } = useParams();
  const [projectDetail, setProjectDetail] = useState<ProjectType>();
  const [loadingMsg, setLoadingMsg] = useState("");
  const { settingDetail, setSettingDetail } = useContext(SettingContext);
  const { refreshData, setRefreshData } = useContext(RefreshDataContext);
  const [takeScreenshot, setTakeScreenshot] = useState<any>();
  // TODO: fix screenConfig being called twice by creating proxy state
  // const [screenConfigOriginal, setScreenConfigOriginal] = useState<
  //   ScreenConfigType[[]]
  // >([]);
  const [screenConfig, setScreenConfig] = useState<ScreenConfigType[]>([]);

  useEffect(() => {
    projectid! && GetProjectDetail();
  }, []);

  //refresh screenConfig after del
  useEffect(() => {
    if (refreshData?.method == "screenConfig") {
      GetProjectDetail();
    }
  }, [refreshData]);

  const GetProjectDetail = async () => {
    setLoadingMsg("Generating Canvas...");
    setLoading(true);
    const result = await axios.get(`/api/project?projectId=` + projectid);
    setProjectDetail(result?.data?.projectDetail);
    // setScreenConfigOriginal(result?.data?.screenConfigOriginal);
    setScreenConfig(result?.data?.screenConfig);
    setSettingDetail(result?.data?.projectDetail);
    setLoading(false);
    setLoadingMsg("");
  };

  useEffect(() => {
    if (projectDetail && screenConfig && screenConfig.length == 0) {
       
      generateScreenConfig();
    } else if (projectDetail && screenConfig) {
       
      GenerateScreenUIUX();
    }
  }, [screenConfig]);

  async function generateScreenConfig() {
    console.log("generating screen config");
    setLoadingMsg("Generating Screen Config...");
    setLoading(true);
    console.log(projectDetail?.device);
    const result = await axios.post("/api/generate-config", {
      userInput: projectDetail?.userInput,
      deviceType: projectDetail?.device,
      projectId: projectid,
    });
    console.log(result);
    GetProjectDetail();
    setLoading(false);
  }

  async function GenerateScreenUIUX() {
    setLoadingMsg("Generating UI UX...");
    setLoading(true);

    for (let index = 0; index < screenConfig.length; index++) {
      const screen = screenConfig[index];
      if (screen?.code) continue;
      setLoadingMsg("Generating Screen " + index);
      const result = await axios.post("/api/generate-screen-ui", {
        projectId: projectid,
        screenId: screen.screenId,
        screenName: screen.screenName,
        purpose: screen.purpose,
        screenDescription: screen.screenDescription,
      });
      setScreenConfig((prev) =>
        prev.map((item, i) => (i === index ? result.data : item)),
      );
    }
    setLoading(false);
    takeScreenshot(Date.now());
  }
  return (
    <div>
      <ProjectHeader />
      <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] overflow-hidden relative">
        {loading && (
          <div className="absolute inset-x-0 top-20 flex justify-center z-50 pointer-events-none">
            <LoaderFive text={loadingMsg} />
          </div>
        )}
        {/* settings */}
        <div className="w-full md:w-auto h-auto md:h-full z-10 shrink-0">
          {projectDetail ? (
            <SectionSettings
              projectDetail={projectDetail}
              screenDescription={screenConfig[0]?.screenDescription}
              takeScreenshot={() => setTakeScreenshot(Date.now())}
            />
          ) : (
            <div className="flex items-center justify-center p-10 w-full md:w-[300px] border-b md:border-r h-full">
              <Loader className="animate-spin text-blue-500" />
            </div>
          )}
        </div>
        {/* canvas */}
        <div className="flex-1 w-full h-[50vh] md:h-full relative z-0">
          <Canvas
            projectDetail={projectDetail}
            screenConfig={screenConfig}
            loading={loading}
            takeScreenshot={takeScreenshot}
          />
        </div>
      </div>
    </div>
  );
};

export default ProjectCanvasPlayground;
