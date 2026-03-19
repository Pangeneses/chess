import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatabaseURIComponent } from './database.uri.component';

describe('DatabaseURIComponent', () => {
  let component: DatabaseURIComponent;
  let fixture: ComponentFixture<DatabaseURIComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatabaseURIComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DatabaseURIComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
