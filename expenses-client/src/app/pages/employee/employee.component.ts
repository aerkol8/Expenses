import { Component } from '@angular/core';

import { NavbarComponent } from '../../components/navbar/navbar.component';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './employee.component.html',
})
export class EmployeePageComponent {}
