export interface Bus {
    busId: number;
    registrationNumber: string;
    fuelType: string;
    capacity: number;
    modelYear: number;
    manufacturer: string;
    selected?: boolean;
  }
  
  export interface BusCreateModel {
    registrationNumber: string;
    fuelType: string;
    capacity: number;
    modelYear: number;
    manufacturer: string;
  }
  
  export interface BusUpdateModel extends BusCreateModel {
    busId: number;
  }