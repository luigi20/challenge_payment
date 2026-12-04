import { User } from '../user';

describe('Create User', () => {
  it('should be able to create a User', () => {
    const user = new User({
      email: 'pedro@hotmail.com',
      status: 'ativo',
      name: 'Pedro',
      created_at: new Date(),
      updated_at: new Date(),
      last_login_at: new Date(),
    });
    expect(user).toBeTruthy();
  });
});
