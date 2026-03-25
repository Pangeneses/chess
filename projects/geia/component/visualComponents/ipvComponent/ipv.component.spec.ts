import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IpvComponent } from './ipv.component';

describe('ipvComponent component', () => {
  let component: IpvComponent;
  let fixture: ComponentFixture<IpvComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [IpvComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IpvComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
