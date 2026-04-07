import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DevicePage } from './device.page';

describe('DevicePage', () => {
  let Page: DevicePage;
  let fixture: ComponentFixture<DevicePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DevicePage],
    }).compileComponents();

    fixture = TestBed.createComponent(DevicePage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
