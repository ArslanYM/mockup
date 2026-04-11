"use client";
import React, { useState } from "react";
import { Background } from "@/components/theme/background";
import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { ArrowRightIcon, Loader } from "lucide-react";
import { suggestions } from "@/data/constant";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Rocket, Ship } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
const Hero = () => {
  const [userInput, setUserInput] = useState<string>();
  const [device, setDevice] = useState<string>("website");
  const [loading, setLoading] = useState(false);
  const words = [
    {
      text: "Design",
    },
    {
      text: "High",
    },
    {
      text: "Quality",
    },
    {
      text: "Website",
    },
    {
      text: "And",
    },
    {
      text: "Mobile",
    },
    {
      text: "Designs",
    },

    {
      text: "With",
    },
    {
      text: "Mockup.",
      className: "text-blue-700 dark:text-blue-500",
    },
  ];

  const router = useRouter();

  const user = useUser();

  async function onCreateProject() {
    if (!user) {
      router.push("/sign-in");
      return;
    }

    if (!userInput && !device) {
      return;
    }
    setLoading(true);
    const projectId = crypto.randomUUID();

    const result = await axios.post("/api/project", {
      projectId: projectId,
      userInput: userInput,
      device: device,
    });

    if (result.data.Message == "Buy the pro version to create more") {
      toast.error(result.data.Message);
       setLoading(false);
      return;
    }
    console.log(result.data);
    setLoading(false);

    router.push(`/project/${projectId}`);
  }
  return (
    <div className="relative min-h-[90vh] flex flex-col justify-center overflow-hidden">
      <Background />
      <div className="relative z-10 flex flex-col items-center justify-center gap-6 mt-10 md:mt-20 p-6 md:px-10 lg:px-24">
        <AnimatedShinyText className="inline-flex items-center justify-center px-5 py-2 rounded-full border border-neutral-200 dark:border-neutral-800 bg-white/50 dark:bg-black/50 backdrop-blur-md shadow-sm transition ease-out hover:text-neutral-600 hover:duration-300 hover:dark:text-neutral-400">
          <span className="text-sm font-medium">✨ Introducing Mockup</span>
          <ArrowRightIcon className="ml-2 size-3.5 transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
        </AnimatedShinyText>
        <div className="max-w-4xl text-center px-4">
          <TypewriterEffect className="md:text-5xl lg:text-7xl font-bold tracking-tight" words={words} />
        </div>
        <p className="text-center mt-4 md:mt-6 text-neutral-600 dark:text-neutral-300 md:text-xl font-medium max-w-2xl px-4 relative">
          Imagine your perfect idea and let us turn it into reality in seconds.
        </p>
        <div className="w-full max-w-2xl px-4">
          <InputGroup className="flex flex-col sm:flex-row w-full gap-3 sm:gap-6 mt-6 sm:mt-10 z-10 justify-center items-stretch sm:items-center bg-white/40 dark:bg-black/40 backdrop-blur-xl p-3 sm:p-4 rounded-2xl border border-neutral-200/50 dark:border-neutral-800/50 shadow-2xl">
            <InputGroupTextarea
              onChange={(e) => {
                setUserInput(e.target?.value);
              }}
              value={userInput}
              data-slot="input-group-control"
              className="flex-1 field-sizing-content min-h-[60px] sm:min-h-[80px] w-full resize-none rounded-xl bg-white/60 dark:bg-white/5 px-4 py-3 text-base sm:text-lg transition-[color,box-shadow] outline-none group-focus-within:ring-2 ring-blue-500/50 border-none placeholder:text-neutral-400"
              placeholder="I want to create a mockup for my..."
            />
            <InputGroupAddon align="block-end" className="flex flex-row justify-between sm:flex-col gap-3">
              <Select value={device} onValueChange={setDevice}>
                <SelectTrigger className="w-full sm:w-[150px] bg-white/60 dark:bg-white/5 border-none rounded-xl h-[42px] focus:ring-2 focus:ring-blue-500/50">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="mobile">Mobile App</SelectItem>
                </SelectContent>
              </Select>
              <InputGroupButton
                disabled={loading}
                className="w-full sm:w-auto h-[42px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all shadow-md shadow-blue-500/20"
                size="sm"
                variant="default"
                onClick={() => {
                  onCreateProject();
                }}
              >
                {loading ? (
                  <Loader className="animate-spin size-4 mx-auto" />
                ) : (
                  <div className="flex gap-2 items-center justify-center">
                    <Rocket className="size-4" />
                    Ship Now
                  </div>
                )}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mt-8 sm:mt-12 w-full max-w-4xl px-4">
          {suggestions.map((suggestion, _) => {
            return (
              <div
                className="border border-neutral-200 dark:border-neutral-800 bg-white/30 dark:bg-neutral-900/40 backdrop-blur-md cursor-pointer px-4 sm:px-6 py-3 sm:py-4 flex gap-3 sm:flex-col items-center z-10 transition-all hover:scale-105 hover:bg-blue-50 hover:dark:bg-blue-900/20 hover:border-blue-200 dark:hover:border-blue-800 rounded-2xl shadow-sm hover:shadow-xl group"
                key={_}
                onClick={() => {
                  setUserInput(suggestion?.description);
                }}
              >
                <div className="text-2xl sm:text-3xl group-hover:scale-110 transition-transform">{suggestion?.icon}</div>
                <h1 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 text-left sm:text-center">
                  {suggestion.name}
                </h1>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Hero;
