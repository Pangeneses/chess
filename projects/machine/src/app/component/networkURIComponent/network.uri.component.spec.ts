import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkURIComponent } from './network.uri.component';

describe('NetworkURIComponent', () => {
  let component: NetworkURIComponent;
  let fixture: ComponentFixture<NetworkURIComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkURIComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkURIComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
