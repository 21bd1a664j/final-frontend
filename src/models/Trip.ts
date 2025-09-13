export interface Trip {
    tripId: number;
    nameOfTrip: string;
    startingLocation: string;
    destinationLocation: string;
    durationOfTrip: number;
    costOfTrip: number;
    selected?: boolean;
  }
  
  export interface TripCreateModel {
    nameOfTrip: string;
    startingLocation: string;
    destinationLocation: string;
    durationOfTrip: number;
    costOfTrip: number;
  }
  
  export interface TripUpdateModel extends TripCreateModel {
    tripId: number;
  }