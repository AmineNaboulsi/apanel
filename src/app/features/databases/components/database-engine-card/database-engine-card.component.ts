import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface DatabaseEngine {
  name: string;
  type: string;
  description: string;
  logoPath: string;
  route: string;
  databaseType?: string; // e.g., "Relational database", "NoSQL"
  versions?: string[]; // e.g., ["14", "15", "16"]
}

@Component({
  selector: 'app-database-engine-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './database-engine-card.component.html',
  styleUrl: './database-engine-card.component.css'
})
export class DatabaseEngineCardComponent {
  @Input() engine!: DatabaseEngine;
}
