import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { env } from '../config';
import type { INestApplication } from '@nestjs/common';
import type { Request, Response } from 'express';

export interface ServiceInfo {
  name: string;
  version: string;
}

// `/`: Swagger in development, the health of the service anywhere else. Call it after requestLogger, before listen
export function docsOrHealth(app: INestApplication, { name, version }: ServiceInfo) {
  if (env.isDevelopment) {
    const config = new DocumentBuilder().setTitle(name).setVersion(version).build();

    return SwaggerModule.setup('/', app, SwaggerModule.createDocument(app, config));
  }

  // Straight on the server, like Swagger: no guard, prefix or interceptor of the app reaches it
  app.getHttpAdapter().get('/', (_: Request, response: Response) => {
    response.json({ service: name, status: 'ok', version });
  });
}
