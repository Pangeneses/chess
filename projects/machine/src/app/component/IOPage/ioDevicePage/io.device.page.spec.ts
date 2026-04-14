import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IODevicePage } from './io.device.page';

describe('IODevicePage', () => {
  let component: IODevicePage;
  let fixture: ComponentFixture<IODevicePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IODevicePage],
    }).compileComponents();

    fixture = TestBed.createComponent(IODevicePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
