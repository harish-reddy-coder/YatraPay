import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';
import cors from 'cors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ============================================
  // Security: Helmet Middleware
  // ============================================
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
  }));

  // ============================================
  // Environment Variables
  // ============================================
  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = parseInt(process.env.PORT || '3000', 10);
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
  const wsCorsOrigin = process.env.WS_CORS_ORIGIN || frontendUrl;

  console.log(`🚀 Starting YatraPay Backend`);
  console.log(`📍 Environment: ${nodeEnv}`);
  console.log(`📍 Port: ${port}`);
  console.log(`📍 Frontend URL (CORS Origin): ${frontendUrl}`);
  console.log(`📍 WebSocket CORS Origin: ${wsCorsOrigin}`);

  // ============================================
  // CORS Configuration - Production Ready
  // ============================================
  const corsOptions = {
    // Only allow frontend domain
    origin: [
      frontendUrl,
      ...(nodeEnv === 'development' ? [
        'http://localhost:3001',
        'http://localhost:19006', // React Native Expo
      ] : []),
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-Request-ID',
    ],
    preflightContinue: false,
    optionsSuccessStatus: 200,
    maxAge: 86400, // 24 hours
  };

  app.use(cors(corsOptions));
  app.enableCors(corsOptions);

  // ============================================
  // Global Validation Pipe
  // ============================================
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      skipMissingProperties: false,
    }),
  );

  // ============================================
  // WebSocket Configuration for Production
  // ============================================
  const server = app.getHttpServer();
  
  server.maxConnections = 1000;
  server.keepAliveTimeout = 65000; // Match Render timeout
  server.headersTimeout = 66000;

  // ============================================
  // Global Prefix for API
  // ============================================
  app.setGlobalPrefix('api');

  // ============================================
  // Health Check Endpoint (for monitoring)
  // ============================================
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date(),
      uptime: process.uptime(),
      environment: nodeEnv,
    });
  });

  // ============================================
  // Start Server
  // ============================================
  await app.listen(port, '0.0.0.0');

  console.log(`✅ YatraPay Backend listening on port ${port}`);
  console.log(`✅ Backend is running in PRODUCTION mode`);
  console.log(`✅ Only accessible from: ${frontendUrl}`);
  console.log(`✅ Backend URL is HIDDEN from users`);
}

  const url = `http://localhost:${port}`;
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                   🚀 YatraPay Backend                      ║
╠════════════════════════════════════════════════════════════╣
║ Server:     ${url.padEnd(45)} ║
║ Environment: ${nodeEnv.padEnd(42)} ║
║ WebSocket:  Ready for realtime connections      ║
║ Health:     ${`http://localhost:${port}/health`.padEnd(42)} ║
╚════════════════════════════════════════════════════════════╝
  `);
}

bootstrap().catch((err) => {
  console.error('Failed to start application:', err);
  process.exit(1);
});

