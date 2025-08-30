import { MongoDbCollection, MongoDocument } from "@/modules/mongoDb"
import { Db } from "mongodb"

const collectionName = 'user'

export interface UserStruct {
  givenName: string
  familyName?: string
  email?: string
  profilePictureUrl?: string
}

export type UserDocument = UserStruct & MongoDocument

const collectionSchema = {
  type: 'object',
  properties: {
    givenName: { type: 'string' },
    familyName: { type: 'string' },
    email: { type: 'string' },
    profilePictureUrl: { type: 'string' }
  },
  required: [
    'givenName'
  ]
}

export class UserCollection extends MongoDbCollection<UserStruct> {
  
  constructor ({ dbConnection }: { dbConnection: Db }) {
    super({ dbConnection, collectionName, schema: collectionSchema })
  }

}
