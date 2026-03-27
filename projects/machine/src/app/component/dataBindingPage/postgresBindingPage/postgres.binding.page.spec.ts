import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostgresBindingPage } from './postgres.binding.page';

describe('PostgresBindingPage', () => {
  let component: PostgresBindingPage;
  let fixture: ComponentFixture<PostgresBindingPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostgresBindingPage],
    }).compileComponents();

    fixture = TestBed.createComponent(PostgresBindingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
