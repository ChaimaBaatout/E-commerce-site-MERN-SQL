import { Sequelize } from 'sequelize';
import 'dotenv/config';

const dialect = process.env.DB_DIALECT || 'mysql';

export const sequelize =
  dialect === 'sqlite'
    ? new Sequelize({ dialect: 'sqlite', storage: 'database.sqlite', logging: false })
    : new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false,
        // DB_SSL=true pour une base distante qui exige une connexion chiffrée (ex. accès distant MonsterASP)
        dialectOptions: process.env.DB_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {},
      });
