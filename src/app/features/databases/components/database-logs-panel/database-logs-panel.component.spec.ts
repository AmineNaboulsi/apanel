import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatabaseLogsPanelComponent } from './database-logs-panel.component';

describe('DatabaseLogsPanelComponent', () => {
  let component: DatabaseLogsPanelComponent;
  let fixture: ComponentFixture<DatabaseLogsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseLogsPanelComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DatabaseLogsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
