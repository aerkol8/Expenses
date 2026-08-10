import { Routes } from '@angular/router';
import { USER_ROLES } from './models/user';
import { LoginComponent } from './pages/login/login.component';
import { EmployeePageComponent } from './pages/employee/employee.component';
import { SubmittedExpensesPageComponent } from './pages/submitted-expenses/submitted-expenses.component';
import { ManagerPageComponent } from './pages/manager/manager.component';
import { AccountantPageComponent } from './pages/accountant/accountant.component';
import { AdminPageComponent } from './pages/admin/admin.component';
import { AdminReportsPageComponent } from './pages/admin-reports/admin-reports.component';
import { ExpenseDetailPageComponent } from './pages/expense-detail/expense-detail.component';
import { authGuard } from './guards/auth.guard';
import { homeRedirect, roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: 'employee/submitted-expenses/:id',
    component: ExpenseDetailPageComponent,
    canActivate: [authGuard, roleGuard],
    data: {
      roles: [USER_ROLES.employee],
      detailSource: 'employee',
      backRoute: '/employee/submitted-expenses',
      backLabel: 'Back to Submitted Expenses',
    },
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
    path: 'manager/expense-forms/:id',
    component: ExpenseDetailPageComponent,
    canActivate: [authGuard, roleGuard],
    data: {
      roles: [USER_ROLES.manager],
      detailSource: 'manager',
      backRoute: '/manager',
      backLabel: 'Back to Manager Panel',
    },
  },
  {
    path: 'manager',
    component: ManagerPageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.manager] },
  },
  {
    path: 'accountant/expense-forms/:id',
    component: ExpenseDetailPageComponent,
    canActivate: [authGuard, roleGuard],
    data: {
      roles: [USER_ROLES.accountant],
      detailSource: 'accountant',
      backRoute: '/accountant',
      backLabel: 'Back to Accountant Panel',
    },
  },
  {
    path: 'accountant',
    component: AccountantPageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.accountant] },
  },
  {
    path: 'admin/reports',
    component: AdminReportsPageComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: [USER_ROLES.admin] },
  },
  {
    path: 'admin/expense-forms/:id',
    component: ExpenseDetailPageComponent,
    canActivate: [authGuard, roleGuard],
    data: {
      roles: [USER_ROLES.admin],
      detailSource: 'admin',
      backRoute: '/admin',
      backLabel: 'Back to Admin Panel',
    },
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
