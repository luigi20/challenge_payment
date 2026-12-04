import { Injectable, NestMiddleware } from '@nestjs/common';
import { AppError } from '@utils/app_error';
import { NextFunction, Request } from 'express';

@Injectable()
export class TokenMiddleware implements NestMiddleware {
  constructor() {}

  async use(req: Request, res: Response, next: NextFunction) {
    const authorizationHeader = req.headers['authorization'];
    if (!authorizationHeader) throw new AppError('Internal Server Error', 500);
    const splittedHeader = authorizationHeader.split(' ');
    if (splittedHeader[1] == 'undefined' || splittedHeader[1] == '') {
      throw new AppError('Token inválido', 401);
    }
    next();
  }
}
