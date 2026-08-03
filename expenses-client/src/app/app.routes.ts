import { Routes } from '@angular/router';
import { USER_ROLES } from './models/user';
import { LoginComponent } from './pages/login/login.component';
import { EmployeePageComponent } from './pages/employee/employee.component';
import { SubmittedExpensesPageComponent } from './pages/submitted-expenses/submitted-expenses.component';
import { ManagerPageComponent } from './pages/manager/manager.component';
import { AccountantPageComponent } from './pages/accountant/accountant.component';
import { AdminPageComponent } from './pages/admin/admin.component';
import { authGuard } from './guards/auth.guard';
import { homeRedirect, roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'employee/submitted-expenses',
    component: SubmittedExpensesPageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.employee] },
  },
  {
    path: 'employee',
    component: EmployeePageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.employee] },
  },
  {
    path: 'manager',
    component: ManagerPageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.manager] },
  },
  {
    path: 'accountant',
    component: AccountantPageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.accountant] },
  },
  {
    path: 'admin',
    component: AdminPageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.admin] },
  },
  {
    path: '',
    redirectTo: homeRedirect,
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: homeRedirect,
  },
];
