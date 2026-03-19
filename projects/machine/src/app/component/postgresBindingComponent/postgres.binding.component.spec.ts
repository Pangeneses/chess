import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostgresBindingComponent } from './postgres.binding.component';

describe('PostgresBindingComponent', () => {
  let component: PostgresBindingComponent;
  let fixture: ComponentFixture<PostgresBindingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostgresBindingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PostgresBindingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
