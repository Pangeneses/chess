import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UriPageComponent } from './uri.component';

describe('UriPageComponent', () => {
  let component: UriPageComponent;
  let fixture: ComponentFixture<UriPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UriPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UriPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
