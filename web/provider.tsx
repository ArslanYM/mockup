"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { UserDetailContext } from "./context/UserDetailContext";
import { SettingContext } from "./context/SettingContext";
import { RefreshDataContext } from "./context/RefreshDataContext";
import { useUser } from "@clerk/nextjs";

function Provider({ children }: any) {
  const [userDetail, setUserDetail] = useState();
  const [settingDetail, setSettingDetail] = useState();
  const [refreshData, setRefreshData] = useState();
  const { user } = useUser();

  const CreateNewUser = async () => {
    try {
      const result = await axios.post("/api/user", {});
      setUserDetail(result?.data);
    } catch (err) {
      console.error("Failed to authenticate user route:", err);
    }
  };

  useEffect(() => {
    if (user) {
      CreateNewUser();
    }
  }, [user]);

  return (
    <div>
      <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
        <SettingContext.Provider value={{ settingDetail, setSettingDetail }}>
          <RefreshDataContext.Provider
            value={{ refreshData, setRefreshData }}
          >
            {children}
          </RefreshDataContext.Provider>
        </SettingContext.Provider>
      </UserDetailContext.Provider>
    </div>
  );
}

export default Provider;
