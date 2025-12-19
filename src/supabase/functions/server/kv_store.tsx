// kv_store.tsx
import { MongoClient, Db, Collection } from "npm:mongodb";

let client: MongoClient | null = null;
let db: Db | null = null;

const connect = async (): Promise<Db> => {
  if (!client) {
    const mongoUrl = Deno.env.get("MONGO_URL") || "mongodb://localhost:27017";
    const dbName = Deno.env.get("MONGO_DB_NAME") || "adhd_detection_platform";
    
    client = new MongoClient(mongoUrl);
    await client.connect();
    db = client.db(dbName);
  }
  return db;
};

// Set stores a key-value pair in the database.
export const set = async (key: string, value: any): Promise<void> => {
  const database = await connect();
  const collection: Collection = database.collection("kv_store");
  
  await collection.updateOne(
    { key },
    { $set: { key, value } },
    { upsert: true }
  );
};

// Get retrieves a key-value pair from the database.
export const get = async (key: string): Promise<any> => {
  const database = await connect();
  const collection: Collection = database.collection("kv_store");
  
  const result = await collection.findOne({ key });
  return result?.value;
};

// Delete deletes a key-value pair from the database.
export const del = async (key: string): Promise<void> => {
  const database = await connect();
  const collection: Collection = database.collection("kv_store");
  
  await collection.deleteOne({ key });
};

// Sets multiple key-value pairs in the database.
export const mset = async (keys: string[], values: any[]): Promise<void> => {
  const database = await connect();
  const collection: Collection = database.collection("kv_store");
  
  const operations = keys.map((key, i) => ({
    updateOne: {
      filter: { key },
      update: { $set: { key, value: values[i] } },
      upsert: true
    }
  }));
  
  await collection.bulkWrite(operations);
};

// Gets multiple key-value pairs from the database.
export const mget = async (keys: string[]): Promise<any[]> => {
  const database = await connect();
  const collection: Collection = database.collection("kv_store");
  
  const results = await collection.find({ key: { $in: keys } }).toArray();
  
  // Créer un objet de résultats pour un accès facile
  const resultMap: Record<string, any> = {};
  results.forEach((result: any) => {
    resultMap[result.key] = result.value;
  });
  
  // Retourner les valeurs dans le même ordre que les clés
  return keys.map(key => resultMap[key]);
};

// Deletes multiple key-value pairs from the database.
export const mdel = async (keys: string[]): Promise<void> => {
  const database = await connect();
  const collection: Collection = database.collection("kv_store");
  
  await collection.deleteMany({ key: { $in: keys } });
};

// Search for key-value pairs by prefix.
export const getByPrefix = async (prefix: string): Promise<any[]> => {
  const database = await connect();
  const collection: Collection = database.collection("kv_store");
  
  const results = await collection.find({ 
    key: { $regex: `^${prefix}` } 
  }).toArray();
  
  return results.map((result: any) => result.value);
};