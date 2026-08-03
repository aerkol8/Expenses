export const USER_ROLES = {
  employee: 'Employee',
  manager: 'Manager',
  accountant: 'Accountant',
  admin: 'Admin',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export interface User {
  userId: string;
  userName: string;
  roles: UserRole[];
}
