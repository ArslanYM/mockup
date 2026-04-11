import { db } from "@/config/db";
import { openrouter } from "@/config/openrouter";
import { ProjectTable, ScreenConfigTable } from "@/config/schema";
import {
  APP_LAYOUT_CONFIG_PROMPT,
  GENERATE_NEW_SCREEN_IN_EXISITING_PROJECT_PROJECT,
} from "@/data/Prompt";
import { NextRequest, NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
export async function POST(req: NextRequest) {
  const { userInput, deviceType, projectId, oldScreenDescription, theme } =
    await req.json();

  try {
    const aiResult: any = await openrouter.chat.send({
      model: process.env.OPENROUTER_API_MODEL || "google/gemini-pro",
      messages: [
        {
          role: "system",
          content: [
            {
              type: "text",
              text: oldScreenDescription
                ? GENERATE_NEW_SCREEN_IN_EXISITING_PROJECT_PROJECT.replace(
                    "{deviceType}",
                    deviceType,
                  ).replace("{theme}", theme)
                : APP_LAYOUT_CONFIG_PROMPT.replace("{deviceType}", deviceType),
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: oldScreenDescription
                ? userInput + "\nOld Screen Description is:\n" + oldScreenDescription
                : userInput,
            },
          ],
        },
      ],
      stream: false,
    });
    
    if (aiResult?.error) {
      console.error("OpenRouter API Error:", aiResult.error);
      return NextResponse.json({ msg: aiResult.error.message || "Provider error" }, { status: 500 });
    }

    let aiRespText = aiResult?.choices?.[0]?.message?.content;
    
    if (!aiRespText) {
      console.error("Missing content in AI Response:", aiResult);
      return NextResponse.json({ msg: "AI rate limited or failed to respond" }, { status: 500 });
    }

    // Absolutely foolproof JSON extraction (grabs everything from the first '{' to the last '}')
    const jsonMatch = aiRespText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("No JSON object found in AI response:", aiRespText);
      return NextResponse.json({ msg: "AI generated invalid unparseable format." }, { status: 500 });
    }

    let JSONAiResult;
    try {
      JSONAiResult = JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      console.error("AI Output failed JSON.parse():", jsonMatch[0]);
      return NextResponse.json({ msg: "AI model failed to generate valid configuration schema." }, { status: 500 });
    }

    if (JSONAiResult) {
      if (!oldScreenDescription) {
        await db
          .update(ProjectTable)
          .set({
            projectVisualDescription: JSONAiResult.projectVisualDescription,
            projectName: JSONAiResult.projectName,
            theme: JSONAiResult.theme,
          })
          .where(eq(ProjectTable.projectId, projectId as string));
      }

      if (JSONAiResult.screens && Array.isArray(JSONAiResult.screens)) {
        await Promise.all(JSONAiResult.screens.map(async (screen: any) => {
          await db.insert(ScreenConfigTable).values({
            projectId: projectId,
            purpose: screen.purpose,
            screenDescription: screen.layoutDescription || screen.screenDescription,
            screenId: screen.id || screen.screenId,
            screenName: screen.name || screen.screenName,
          });
        }));
      }
      return NextResponse.json(JSONAiResult);
    } else {
      return NextResponse.json({ msg: "Internal Server Error" }, { status: 500 });
    }
  } catch (err: any) {
    console.error("Fatal AI Request Error:", err);
    return NextResponse.json({ msg: err.message || "Failed generic request" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("projectId");
  const screenId = req.nextUrl.searchParams.get("screenId");

  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ msg: "Unauthorized" });
  }
  const result = await db
    .delete(ScreenConfigTable)
    .where(
      and(
        eq(ScreenConfigTable.screenId, screenId as string),
        eq(ScreenConfigTable.projectId, projectId as string),
      ),
    );

  return NextResponse.json({ msg: "Deleted" });
}
