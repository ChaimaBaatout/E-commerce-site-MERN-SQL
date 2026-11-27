import { Sequelize } from 'sequelize';
import 'dotenv/config';

const dialect = process.env.DB_DIALECT || 'mysql';

export const sequelize =
  dialect === 'sqlite'
    ? new Sequelize({ dialect: 'sqlite', storage: 'database.sqlite', logging: false })
    : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: false,
      });
