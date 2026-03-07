import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatabaseWizardContainerComponent } from './database-wizard-container.component';

describe('DatabaseWizardContainerComponent', () => {
  let component: DatabaseWizardContainerComponent;
  let fixture: ComponentFixture<DatabaseWizardContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseWizardContainerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DatabaseWizardContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
