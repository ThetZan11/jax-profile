import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import {
  ExpressAdapter,
  NestExpressApplication,
} from '@nestjs/platform-express';
import express, { Express, Request, Response } from 'express';
import { AppModule } from '../dist/app.module';
import { configureApp } from '../dist/bootstrap';

let cachedExpress: Promise<Express> | null = null;

async function getServer(): Promise<Express> {
  if (!cachedExpress) {
    cachedExpress = (async () => {
      const server = express();
      const app = await NestFactory.create<NestExpressApplication>(
        AppModule,
        new ExpressAdapter(server),
      );
      configureApp(app);
      await app.init();
      return server;
    })();
  }
  return cachedExpress;
}

export default async function handler(req: Request, res: Response) {
  const server = await getServer();
  return server(req, res);
}
