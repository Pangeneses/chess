import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SamplerPage } from './sampler.page';

describe('SamplerPage', () => {
  let Page: SamplerPage;
  let fixture: ComponentFixture<SamplerPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SamplerPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SamplerPage);
    Page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(Page).toBeTruthy();
  });
});
