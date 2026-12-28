import { demoLogin } from '../domain/schedule';
import type { Employee } from '../domain/schedule';

export function authenticate(
  email: string,
  password: string
): Employee | undefined {
  return demoLogin(email, password);
}