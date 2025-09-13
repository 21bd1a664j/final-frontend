export interface TripMaster {
  tripMasterId: number;
    busId: number;
    tripId: number;
    numberOfPassengers: number;
    tripDate: string;
    conductorName: string;
    driverName: string;
    selected?:boolean;
    bus?: {
      busId: number;
      registrationNumber: string;
      manufacturer: string;
      capacity: number;
    };
    trip?: {
      tripId: number;
      nameOfTrip: string;
      startingLocation: string;
      destinationLocation: string;
      costOfTrip: number;
    };
  }
  
  export interface TripMasterCreateModel {
    busId: number;
    tripId: number;
    numberOfPassengers: number;
    tripDate: string;
    conductorName: string;
    driverName: string;
    
  }
  
  export interface TripMasterUpdateModel extends TripMasterCreateModel {
    tripMasterId: number;
  }