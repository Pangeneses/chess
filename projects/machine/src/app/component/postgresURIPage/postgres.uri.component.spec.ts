import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PostgresURIPageComponent } from './postgres.uri.component';

describe('PostgresURIPageComponent', () => {
  let component: PostgresURIPageComponent;
  let fixture: ComponentFixture<PostgresURIPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostgresURIPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PostgresURIPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
