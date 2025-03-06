import { MongoDbCollection, MongoDocument } from "@/modules/mongoDb"
import { Db, ObjectId } from "mongodb"

export const coreFileCollectionName = 'coreFile'

export interface CoreFileStruct {
  s3Key: string
  originalFileName: string
  size: number
  mimeType: string
  url: string
  isPublic: boolean
  userId: ObjectId
  status: 'signedUrlRequested' | 'uploaded' | 'assigned'
}

export type CoreFileDocument = CoreFileStruct & MongoDocument

export type CoreFileClientDocument = CoreFileStruct & MongoDocument & {
  _id: string
}

const collectionSchema = {
  type: 'object',
  properties: {
    s3Key: { type: 'string' },
    userId: { bsonType: 'objectId' },
    originalFileName: { type: 'string' },
    size: { type: 'number' },
    mimeType: { type: 'string' },
    url: { type: 'string' },
    isPublic: { type: 'boolean' },
    status: { type: 'string' }
  },
  required: [
    's3Key',
    'originalFileName',
    'userId',
    'size',
    'mimeType',
    'url',
    'isPublic',
    'status'
  ]
}

export class CoreFileCollection extends MongoDbCollection<CoreFileStruct> {
  
  constructor ({ dbConnection }: { dbConnection: Db }) {
    super({ dbConnection, collectionName: coreFileCollectionName, schema: collectionSchema })
  }

}
