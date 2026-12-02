import dotenv from 'dotenv';

dotenv.config();

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'https://findback-frontend-weld.vercel.app',
  ].join(','),
  db: {
    url: process.env.DATABASE_URL || '',
    ssl: process.env.DATABASE_SSL
      ? process.env.DATABASE_SSL === 'true'
      : process.env.NODE_ENV === 'production',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_only_change_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'FindBack <no-reply@findback.local>',
  },
};

export default env;
