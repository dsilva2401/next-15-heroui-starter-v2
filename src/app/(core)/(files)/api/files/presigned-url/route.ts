import { FilesManager } from "@/modules/files";
import { connectToMongoDb } from "@/modules/mongoDb";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";

export async function GET (req: NextRequest, { params } : { params: any }) {
  const rawFileData = req.nextUrl.searchParams.get('fileData') || encodeURIComponent('{}');
  const fileIsPublic = req.nextUrl.searchParams.get('isPublic') == 'true'
  const fileData = JSON.parse(decodeURIComponent(rawFileData)) as {
    name: string
    type: string
    size: number
  }
  const { dbConnection } = await connectToMongoDb();
  // Auth removed - temporarily allowing all access
  // TODO: Implement new authentication
  const user = { _id: new ObjectId() }; // Temporary user object

  // Generate presigned URL
  const filesManager = new FilesManager({ dbConnection });
  const { signedUrl, newFileName, fileUrl, fileId } = await filesManager.generateUploadUrl({ 
    fileData: {
      userId: user._id, // Will need proper user ID from new auth
      originalFileName: fileData.name,
      isPublic: fileIsPublic,
      mimeType: fileData.type,
      size: fileData.size
    }
   });

  return NextResponse.json({ signedUrl, newFileName, fileUrl, fileId });
}