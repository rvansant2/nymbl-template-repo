import type { Route } from "./+types/api.download-file";
import { S3Service } from "../../../storage/S3Service";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const fileKey = url.searchParams.get("fileKey");

  if (!fileKey) {
    throw new Response("File key is required", { status: 400 });
  }

  try {
    const s3 = new S3Service();
    const bucket = process.env.S3_BUCKET_NAME || "nymbl-customer-files";
    const buffer = await s3.readBuffer(bucket, fileKey);

    // Determine content type based on file extension
    const ext = fileKey.split(".").pop()?.toLowerCase();
    const contentTypeMap: Record<string, string> = {
      pdf: "application/pdf",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      webp: "image/webp",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xls: "application/vnd.ms-excel",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };

    const contentType = contentTypeMap[ext || ""] || "application/octet-stream";
    const filename = fileKey.split("/").pop() || "download";

    // Convert Buffer to ArrayBuffer for Response body
    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength
    );

    return new Response(arrayBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Error downloading file from S3:", error);
    throw new Response("File not found", { status: 404 });
  }
}
