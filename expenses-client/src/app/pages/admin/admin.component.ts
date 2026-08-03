import { Component } from '@angular/core';

import { NavbarComponent } from '../../components/navbar/navbar.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './admin.component.html',
})
export class AdminPageComponent {}
