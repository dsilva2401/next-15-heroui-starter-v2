import { getUserAuthStatusForAPI } from "@/modules/auth";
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
  const { user } = await getUserAuthStatusForAPI({ dbConnection });
  if (!user || file.userId.toString() !== user._id.toString()) {
    return NextResponse.json({
      status: 'not authenticated',
    })
  }
  const { signedUrl } = await filesManager.generateDownloadUrl({ s3Key: file.s3Key });
  return NextResponse.redirect(new URL(signedUrl));
}