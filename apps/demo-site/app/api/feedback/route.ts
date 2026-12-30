
import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";
import { api } from "../../../../../convex/_generated/api";
import type { Id } from "../../../../../convex/_generated/dataModel";

const MAX_SIZE = 25 * 1024 * 1024;

const ACCEPTED = [
  "image/png",
  "image/jpeg",
  "video/mp4",
  "video/webm",
];

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available" },
      { status: 404 }
    );
  }

  try {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    const secret = process.env.DEMO_FEEDBACK_SECRET;
    const platformId = process.env.DEMO_PLATFORM_ID;
    const senderId = process.env.DEMO_SENDER_ID;

    if (!url || !secret || !platformId || !senderId) {
      throw new Error("Missing environment variables");
    }

    const convex = new ConvexHttpClient(url);
    const formData = await request.formData();

    const description = String(
      formData.get("message") ?? ""
    ).trim();

    if (!description) {
      return NextResponse.json(
        { error: "Feedback is required" },
        { status: 400 }
      );
    }

    const files = formData
      .getAll("files")
      .filter((file): file is File => file instanceof File);

    for (const file of files) {
      const type = file.type.split(";")[0];

      if (file.size > MAX_SIZE || !ACCEPTED.includes(type)) {
        return NextResponse.json(
          { error: "Invalid file type or size" },
          { status: 400 }
        );
      }
    }

    const attachments: {
      storageId: Id<"_storage">;
      kind: "image" | "video";
      fileName: string;
      sizeBytes: number;
    }[] = [];

    for (const file of files) {
      const uploadUrl = await convex.mutation(
        api.feedback.generateUploadUrl,
        { secret }
      );

      const upload = await fetch(uploadUrl, {
        method: "POST",
        headers: {
          "Content-Type": file.type.split(";")[0],
        },
        body: file,
      });

      if (!upload.ok) {
        throw new Error("File upload failed");
      }

      const { storageId } = await upload.json();

      attachments.push({
        storageId,
        kind: file.type.startsWith("image/")
          ? "image"
          : "video",
        fileName: file.name,
        sizeBytes: file.size,
      });
    }

    const ticketId = await convex.mutation(
      api.feedback.submit,
      {
        secret,
        platformId: platformId as Id<"platforms">,
        senderId: senderId as Id<"senders">,
        description,
        pageUrl: String(formData.get("pageUrl") ?? ""),
        browser: String(formData.get("browser") ?? "Unknown"),
        os: String(formData.get("os") ?? "Unknown"),
        screenWidth: Number(formData.get("screenWidth") ?? 0),
        screenHeight: Number(formData.get("screenHeight") ?? 0),
        attachments,
      }
    );

    return NextResponse.json({
      success: true,
      ticketId,
    });
  } catch (error) {
    console.error("Feedback failed:", error);

    return NextResponse.json(
      { error: "Feedback could not be saved" },
      { status: 500 }
    );
  }
}
