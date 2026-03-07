import { put } from "@vercel/blob";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const pathname = (formData.get("path") as string | null) ?? "upload";

      if (!file || !(file instanceof File)) {
        return Response.json(
          { error: "Missing or invalid file in form data" },
          { status: 400 },
        );
      }

      const { url } = await put(pathname, file, { access: "public" });
      return Response.json({ url });
    }

    if (contentType.includes("application/json")) {
      const body = await request.json();
      const path =
        typeof body.path === "string" ? body.path : "articles/blob.txt";
      const content =
        typeof body.content === "string" ? body.content : "Hello World!";

      const { url } = await put(path, content, { access: "public" });
      return Response.json({ url });
    }

    return Response.json(
      {
        error:
          "Send multipart/form-data (file upload) or application/json (path + content)",
      },
      { status: 400 },
    );
  } catch (error) {
    console.error("Blob upload error:", error);
    return Response.json({ error: "Failed to upload blob" }, { status: 500 });
  }
}
