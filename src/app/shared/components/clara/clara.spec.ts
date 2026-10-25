import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Clara } from './clara';

describe('Clara', () => {
  let component: Clara;
  let fixture: ComponentFixture<Clara>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Clara],
    }).compileComponents();

    fixture = TestBed.createComponent(Clara);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
