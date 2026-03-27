import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RPCPage } from './rpc.page';

describe('RPCPage', () => {
  let Page: RPCPage;
  let fixture: ComponentFixture<RPCPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RPCPage],
    }).compileComponents();

    fixture = TestBed.createComponent(RPCPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
