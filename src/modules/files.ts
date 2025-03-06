import { CoreFileCollection, CoreFileStruct } from "@/mongo-collections/CoreFile";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Db, ObjectId } from "mongodb";

export class FilesManager {
  
  _dbConnection: Db;
  _s3Client: S3Client;
  _bucketName = process.env.FILES_BUCKET_NAME;
  _bucketRegion = 'us-east-2';

  constructor ({ dbConnection }: {
    dbConnection: Db
  }) {
    this._dbConnection = dbConnection;
    this._s3Client = new S3Client({
      region: this._bucketRegion,
    });
  }

  async generateUploadUrl ({ fileData }: {
    fileData: Omit<Omit<Omit<CoreFileStruct, 'status'>, 'url'>, 's3Key'>
  }) {
    // Generate random key of 32 characters
    const key = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    // Upload to s3
    const fileName = `${key}.${fileData.originalFileName.split('.').pop()}`;
    const command = new PutObjectCommand({
      Bucket: this._bucketName,
      Key: fileName,
      ContentType: fileData.mimeType
    });
    const signedUrl = await getSignedUrl(this._s3Client, command, { expiresIn: 60 });

    // Save to db
    const coreFileCollection = new CoreFileCollection({ dbConnection: this._dbConnection });
    const fileUrl = `${process.env.HOST_URL}/files/${fileName}`
    const out = await coreFileCollection.insertOne({
      ...fileData,
      status: 'signedUrlRequested',
      s3Key: fileName,
      url: fileUrl
    });
    
    // Return url for upload
    return {
      fileId: out._id,
      signedUrl,
      newFileName: fileName,
      fileUrl: fileUrl
    };
  }

  async generateDownloadUrl ({ s3Key }: { s3Key: string }) {
    const command = new GetObjectCommand({
      Bucket: this._bucketName,
      Key: s3Key
    });
    const signedUrl = await getSignedUrl(this._s3Client, command, { expiresIn: 60 });
    return {
      signedUrl
    };
  }

  async removeFileById ({ fileId }: { fileId: ObjectId }) {
    const coreFileCollection = new CoreFileCollection({ dbConnection: this._dbConnection });
    const file = await coreFileCollection.findOne({ _id: fileId });
    if (!file) {
      throw new Error('File not found');
    }
    const command = new DeleteObjectCommand({
      Bucket: this._bucketName,
      Key: file.s3Key
    });
    await this._s3Client.send(command);
    await coreFileCollection.deleteOne({ _id: fileId });
  }

  async removeFileByS3Key ({ s3Key }: { s3Key: string }) {
    const coreFileCollection = new CoreFileCollection({ dbConnection: this._dbConnection });
    const file = await coreFileCollection.findOne({ s3Key });
    if (!file) {
      throw new Error('File not found');
    }
    const command = new DeleteObjectCommand({
      Bucket: this._bucketName,
      Key: s3Key
    });
    await this._s3Client.send(command);
    await coreFileCollection.deleteOne({ s3Key });
    return file;
  }

  async updateFileContent ({ fileId, content, mimeType }: { fileId: ObjectId, content: Buffer, mimeType?: string }) {
    const coreFileCollection = new CoreFileCollection({ dbConnection: this._dbConnection });
    const file = await coreFileCollection.findOne({ _id: fileId });
    if (!file) {
      throw new Error('File not found');
    }
    const command = new PutObjectCommand({
      Bucket: this._bucketName,
      Key: file.s3Key,
      Body: content,
      ContentType: mimeType || file.mimeType
    });
    await this._s3Client.send(command);
    if (mimeType) {
      await coreFileCollection.updateOne({ _id: fileId }, { $set: { mimeType } });
    }
  }

  async loadFileContent ({ fileId }: { fileId: ObjectId }) {
    const coreFileCollection = new CoreFileCollection({ dbConnection: this._dbConnection });
    const file = await coreFileCollection.findOne({ _id: fileId });
    if (!file) {
      throw new Error('File not found');
    }
    const command = new GetObjectCommand({
      Bucket: this._bucketName,
      Key: file.s3Key
    });
    const data = await this._s3Client.send(command);
    const streamToBuffer = (stream: any): Promise<Buffer> => {
      return new Promise((resolve, reject) => {
        const chunks: any[] = [];
        stream.on('data', (chunk: any) => chunks.push(chunk));
        stream.on('error', reject);
        stream.on('end', () => resolve(Buffer.concat(chunks)));
      });
    };
    const bodyContent = await streamToBuffer(data.Body);
    return bodyContent;
  }

}
