import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatabaseCredentialsStepComponent } from './database-credentials-step.component';

describe('DatabaseCredentialsStepComponent', () => {
  let component: DatabaseCredentialsStepComponent;
  let fixture: ComponentFixture<DatabaseCredentialsStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseCredentialsStepComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DatabaseCredentialsStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
