import { Validator } from 'jsonschema';
import { MongoClient, Db, Collection, ObjectId } from 'mongodb'

export interface MongoDocument {
  _id: ObjectId
  _createTimestamp: Date
  _modifyTimestamp: Date
}

// type MongoFindStructure<T> = {
//   [K in keyof T]: T[K] | { $ne: T[K] };
// };
type MongoFindStructure<T> = any;

function validateSchema (obj: any, schema: any): {
  isValid: boolean,
  errors: any[]
} {
  const validator = new Validator()
  const result = validator.validate(obj, schema);
  return {
    isValid: !result.errors.length,
    errors: result.errors || []
  }
}

export class MongoDbCollection <T = any> {

  protected _dbConnection: Db
  protected _collectionName: string
  protected _collection: Collection
  protected _schema: any

  constructor ({ dbConnection, collectionName, schema }: { dbConnection: Db, collectionName: string, schema?: any }) {
    this._dbConnection = dbConnection
    this._collectionName = collectionName
    this._collection = this._dbConnection.collection(this._collectionName)
    this._schema = schema || {}
  }

  async insertOne (data: T): Promise<T & MongoDocument> {
    const validation = validateSchema(data, this._schema)
    if (!validation.isValid) {
      throw new Error(`Invalid schema: ${JSON.stringify(validation.errors)}`)
    }
    const fData: any = {
      ...data,
      _createTimestamp: new Date(),
      _modifyTimestamp: new Date()
    }
    let out = await this._collection.insertOne(fData)
    fData._id = new ObjectId(out.insertedId)
    return fData
  }

  async findOne (
    query: MongoFindStructure<Partial<T & MongoDocument>>
  ): Promise<T & MongoDocument | null> {
    const out = await this._collection.findOne(query) as any
    return out
  }

  async find (query: any): Promise<(T & MongoDocument)[]> {
    const out = await this._collection.find(query) as any
    return out
  }

  async updateOne (query: any, setup: any, options?: any) {
    const out = await this._collection.updateOne(query, setup, options)
    return out
  }

  async updateMany (query: any, setup: any, options?: any) {
    const out = await this._collection.updateMany(query, setup, options)
    return out
  }

  async aggregate (query: any[]) {
    const cursor = await this._collection.aggregate(query)
    const out = await cursor.toArray()
    return out
  }

  async deleteOne (query: any) {
    const out = await this._collection.deleteOne(query)
    return out
  }

  async deleteMany (query: any) {
    const out = await this._collection.deleteMany(query)
    return out
  }
  
}

export class MongoDbCollectionInmutable <T = any> extends MongoDbCollection<T> {

  async insertOne (data: T): Promise<T & MongoDocument> {
    throw new Error('Method not allowed')
  }

  async updateOne (query: any, setup: any, options?: any): Promise<any> {
    throw new Error('Method not allowed')
  }

  async updateMany (query: any, setup: any, options?: any): Promise<any> {
    throw new Error('Method not allowed')
  }

  async deleteOne (query: any): Promise<any> {
    throw new Error('Method not allowed')
  }

}

export default class MongoDb {

  private _dbUrl: string
  private _mongoClient: MongoClient | null = null
  private _dbConnection: Db | null = null

  constructor ({ dbUrl }:{ dbUrl: string }) {
    this._dbUrl = dbUrl
  }

  async connect () {
    if (this._mongoClient && this._dbConnection) { return }
    this._mongoClient = await MongoClient.connect(this._dbUrl, {})
    this._dbConnection = this._mongoClient.db()
  }

  async disconnect () {
    if (!this._mongoClient) { return }
    await this._mongoClient.close()
  }

  isConnected () {
    return !!this._mongoClient && !!this._dbConnection
  }

  getConnection () {
    return this._dbConnection
  }

  getCollection (collectionName: string, schema?: any) {
    if (!this._dbConnection) {
      throw new Error('MongoDb not connected')
    }
    return new MongoDbCollection({
      dbConnection: this._dbConnection,
      collectionName,
      schema
    })
  }

}

let mongoDbMap: { [key: string]: MongoDb } = {}

export async function connectToMongoDb (dbUrl: string = process.env.MONGODB_URL as string) {
  let mongoDb = mongoDbMap[dbUrl]
  if (!mongoDb) {
    mongoDb = new MongoDb({ dbUrl })
    await mongoDb.connect()
    mongoDbMap[dbUrl] = mongoDb
  }
  return {
    mongoDb,
    dbConnection: mongoDb.getConnection() as Db,
    disconnect: async () => {
      await mongoDb.disconnect()
    }
  }
}