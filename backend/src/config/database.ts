import mongoose from 'mongoose';

let dbMode: 'mongodb' | 'in-memory' = 'mongodb';

export const getDatabaseMode = (): string => dbMode;

export const connectDatabase = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskflow_db';
  const isProd = process.env.NODE_ENV === 'production';

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    dbMode = 'mongodb';
    console.log(`✅ MongoDB conectado correctamente (${isProd ? 'Producción/Atlas' : 'Local/Atlas'})`);
  } catch (error) {
    if (isProd) {
      console.error('❌ Error al conectar con MongoDB en producción:', error);
      throw error;
    }

    console.warn('⚠️  MongoDB local no detectado. Iniciando MongoDB en memoria para desarrollo...');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create({
      instance: { launchTimeout: 30000 },
    });
    await mongoose.connect(mongod.getUri());
    dbMode = 'in-memory';
    console.log('✅ Servidor MongoDB en memoria activo para pruebas locales.');
  }
};
