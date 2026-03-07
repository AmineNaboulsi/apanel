import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatabaseType, DatabaseTypeConfig } from '../../models/database.model';

@Component({
  selector: 'app-database-selection-step',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './database-selection-step.component.html',
  styleUrl: './database-selection-step.component.css'
})
export class DatabaseSelectionStepComponent implements OnInit {
  @Input() selectedType: DatabaseType | null = null;
  @Output() typeSelected = new EventEmitter<DatabaseType>();

  databaseTypes: DatabaseTypeConfig[] = [
    {
      type: DatabaseType.MYSQL,
      displayName: 'MySQL',
      description: 'Store data with a lightweight, fast, and easy to use system.',
      logo: '🐬',
      imagePath: 'assets/mysqldb_image.png',
      defaultVersion: '8',
      availableVersions: ['8']
    },
    {
      type: DatabaseType.POSTGRES,
      displayName: 'PostgreSQL',
      description: 'Store data as objects for increased consistency and integrity.',
      logo: '🐘',
      imagePath: 'assets/postgresdb_image.png',
      defaultVersion: '18',
      availableVersions: ['14', '15', '16', '17', '18']
    }
  ];

  ngOnInit(): void {
    // Component initialization
  }

  selectDatabaseType(type: DatabaseType): void {
    this.selectedType = type;
    this.typeSelected.emit(type);
  }

  isSelected(type: DatabaseType): boolean {
    return this.selectedType === type;
  }

  getSelectedDatabaseName(): string {
    if (!this.selectedType) {
      return '';
    }
    const selected = this.databaseTypes.find(dt => dt.type === this.selectedType);
    return selected?.displayName || '';
  }
}
