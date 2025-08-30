import { FilesManager } from "@/modules/files";
import { connectToMongoDb } from "@/modules/mongoDb";
import { CoreFileCollection } from "@/mongo-collections/CoreFile";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";

export async function PUT (req: NextRequest, { params } : { params: Promise<{ fileId: string }> }) {
  const { contentBase64, mimeType } = await req.json() as { contentBase64: string, mimeType?: string };
  const { fileId } = await params
  const { dbConnection } = await connectToMongoDb();
  // Auth removed - temporarily allowing all access
  // TODO: Implement new authentication
  const user = null;
  const coreFileCollection = new CoreFileCollection({ dbConnection });
  const fileData = await coreFileCollection.findOne({ _id: new ObjectId(fileId) });
  if (!fileData) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
  // Auth check disabled
  // if (fileData.userId.toString() !== user._id.toString()) {
  //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  // }
  const filesManager = new FilesManager({ dbConnection });
  await filesManager.updateFileContent({ 
    fileId: new ObjectId(fileId),
    content: Buffer.from(contentBase64, 'base64'),
    mimeType
  });
  return NextResponse.json({ removed: true });
}