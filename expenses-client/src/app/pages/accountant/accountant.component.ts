import { Component } from '@angular/core';

import { NavbarComponent } from '../../components/navbar/navbar.component';

@Component({
  selector: 'app-accountant',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './accountant.component.html',
})
export class AccountantPageComponent {}
