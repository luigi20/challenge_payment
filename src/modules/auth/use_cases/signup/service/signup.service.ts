import { User } from '@modules/auth/user/shared/models/user';
import { IUserRepository } from '@modules/auth/user/shared/repositories/abstract_class/IUser-repository';

import { Injectable } from '@nestjs/common';
import { AppError } from '@utils/app_error';
import argon2 from 'argon2';

interface ISignupRequest {
  email: string;
  password: string;
  name: string;
  document: string;
}

@Injectable()
export class SignUpService {
  constructor(private readonly user_repository: IUserRepository) {}

  public async execute({
    email,
    password,
    name,
    document,
  }: ISignupRequest): Promise<string> {
    const user_exists = await this.user_repository.find_by_email(email);
    if (user_exists) throw new AppError('Credenciais inválidas', 400);
    const user = new User({
      email: email.toLowerCase().trim(),
      name,
      password_hash: await argon2.hash(password),
      status: 'ativo',
    });
    await this.user_repository.create(user);
    return 'Usuário cadastrado com sucesso';
  }
}
