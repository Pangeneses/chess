import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkURIPage } from './network.uri.page';

describe('NetworkURIPage', () => {
  let Page: NetworkURIPage;
  let fixture: ComponentFixture<NetworkURIPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkURIPage],
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkURIPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
