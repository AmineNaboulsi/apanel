import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatabaseReviewStepComponent } from './database-review-step.component';

describe('DatabaseReviewStepComponent', () => {
  let component: DatabaseReviewStepComponent;
  let fixture: ComponentFixture<DatabaseReviewStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseReviewStepComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DatabaseReviewStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
