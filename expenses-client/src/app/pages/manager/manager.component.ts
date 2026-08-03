import { Component } from '@angular/core';

import { NavbarComponent } from '../../components/navbar/navbar.component';

@Component({
  selector: 'app-manager',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './manager.component.html',
})
export class ManagerPageComponent {}
