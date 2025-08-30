import { FilesManager } from "@/modules/files";
import { connectToMongoDb } from "@/modules/mongoDb";
import { CoreFileCollection } from "@/mongo-collections/CoreFile";
import { NextRequest, NextResponse } from "next/server";

export async function GET (req: NextRequest, { params }: { params: Promise<{ fileName: string }> }) {
  const { fileName } = await params;
  const { dbConnection } = await connectToMongoDb();
  const coreFileCollection = new CoreFileCollection({ dbConnection });
  const file = await coreFileCollection.findOne({
    s3Key: fileName,
  })
  if (!file) {
    return NextResponse.json({
      status: 'not found',
    }, { status: 404 });
  }
  const filesManager = new FilesManager({ dbConnection })
  if (file.isPublic) {
    const { signedUrl } = await filesManager.generateDownloadUrl({ s3Key: file.s3Key });
    return NextResponse.redirect(new URL(signedUrl));
  }
  // Auth removed - temporarily allowing all access
  // TODO: Implement new authentication
  const { signedUrl } = await filesManager.generateDownloadUrl({ s3Key: file.s3Key });
  return NextResponse.redirect(new URL(signedUrl));
}