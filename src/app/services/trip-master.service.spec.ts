import { TestBed } from '@angular/core/testing';

import { TripMasterService } from './trip-master.service';

describe('TripMasterService', () => {
  let service: TripMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TripMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
