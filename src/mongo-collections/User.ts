import { MongoDbCollection, MongoDocument } from "@/modules/mongoDb"
import { Db } from "mongodb"

const collectionName = 'user'

export interface UserStruct {
  givenName: string
  familyName?: string
  email?: string
  profilePictureUrl?: string
  authMethod: {
    type: 'kinde'
    kindeId: string
  }
}

export type UserDocument = UserStruct & MongoDocument

const collectionSchema = {
  type: 'object',
  properties: {
    givenName: { type: 'string' },
    familyName: { type: 'string' },
    email: { type: 'string' },
    profilePictureUrl: { type: 'string' },
    authMethod: {
      type: 'object',
      properties: {
        type: { const: 'kinde' },
        kindeId: { type: 'string' }
      },
      required: ['type', 'kindeId']
    }
  },
  required: [
    'givenName',
    'authMethod'
  ]
}

export class UserCollection extends MongoDbCollection<UserStruct> {
  
  constructor ({ dbConnection }: { dbConnection: Db }) {
    super({ dbConnection, collectionName, schema: collectionSchema })
  }

}
