import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RPCComponent } from './rpc.component';

describe('RPCComponent', () => {
  let component: RPCComponent;
  let fixture: ComponentFixture<RPCComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RPCComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RPCComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
