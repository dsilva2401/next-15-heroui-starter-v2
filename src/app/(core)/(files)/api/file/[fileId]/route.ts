import { getUserAuthStatusForAPI } from "@/modules/auth";
import { FilesManager } from "@/modules/files";
import { connectToMongoDb } from "@/modules/mongoDb";
import { CoreFileCollection } from "@/mongo-collections/CoreFile";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE (req: NextRequest, { params } : { params: Promise<{ fileId: string }> }) {
  const { fileId } = await params
  const { dbConnection } = await connectToMongoDb();
  const { user, nextResponse } = await getUserAuthStatusForAPI({ dbConnection });
  if (!user) { return nextResponse }
  const coreFileCollection = new CoreFileCollection({ dbConnection });
  const fileData = await coreFileCollection.findOne({ _id: new ObjectId(fileId) });
  if (!fileData) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
  if (fileData.userId.toString() !== user._id.toString()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const filesManager = new FilesManager({ dbConnection });
  await filesManager.removeFileById({ 
    fileId: new ObjectId(fileId),
  });
  return NextResponse.json({ removed: true });
}

export async function GET (req: NextRequest, { params } : { params: Promise<{ fileId: string }> }) {
  const { fileId } = await params
  const { dbConnection } = await connectToMongoDb();
  const { user, nextResponse } = await getUserAuthStatusForAPI({ dbConnection });
  if (!user) { return nextResponse }
  const coreFileCollection = new CoreFileCollection({ dbConnection });
  const fileData = await coreFileCollection.findOne({ _id: new ObjectId(fileId) });
  if (!fileData) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
  if (fileData.userId.toString() !== user._id.toString()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json(fileData);
}