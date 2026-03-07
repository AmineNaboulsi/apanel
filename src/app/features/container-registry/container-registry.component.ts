import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HasRoleDirective } from '../../directives/has-role.directive';

@Component({
  selector: 'app-container-registry',
  standalone: true,
  imports: [CommonModule, HasRoleDirective],
  templateUrl: './container-registry.component.html',
  styleUrl: './container-registry.component.css'
})
export class ContainerRegistryComponent {
  constructor() {}
}
