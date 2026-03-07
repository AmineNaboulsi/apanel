import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatabaseSelectionStepComponent } from './database-selection-step.component';

describe('DatabaseSelectionStepComponent', () => {
  let component: DatabaseSelectionStepComponent;
  let fixture: ComponentFixture<DatabaseSelectionStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseSelectionStepComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DatabaseSelectionStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
