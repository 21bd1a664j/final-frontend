import { Component } from '@angular/core';
import { User } from '../../models/Register';
import { AuthService } from '../services/auth.service';
import {CommonModule} from '@angular/common';
import { BusService } from '../services/bus.service';
import { TripService } from '../services/trip.service';
import { TripMasterService } from '../services/trip-master.service';
import { RouterModule } from '@angular/router';
import { Bus } from '../../models/Bus';
import { Trip } from '../../models/Trip';
import { TripMaster } from '../../models/TripMaster';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule,RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {


  currentUser: User | null = null;
  buses: Bus[] = [];
  trips: Trip[] = [];
  tripMasters: TripMaster[] = [];

  totalBuses = 0;
  totalTrips = 0;
  totalTripMasters = 0;
  totalPassengers = 0;

  loading = true;

  constructor(
    private authService: AuthService,
    private busService: BusService,
    private tripService: TripService,
    private tripMasterService: TripMasterService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    
    this.busService.getAllBuses().subscribe({
      next: (buses) => {
        this.buses = buses;
        this.totalBuses = buses.length;
        this.loading=false;
      },
      error: (error) => console.error('Error loading buses:', error)
    });

    this.tripService.getAllTrips().subscribe({
      next: (trips) => {
        this.trips = trips;
        this.totalTrips = trips.length;
        this.loading=false;
      },
      error: (error) => console.error('Error loading trips:', error)
    });

    this.tripMasterService.getAllTripMasters().subscribe({
      next: (tripMasters) => {
        this.tripMasters = tripMasters;
        this.totalTripMasters = tripMasters.length;
        this.loading=false;
        this.totalPassengers = tripMasters.reduce((sum, tm) => sum + tm.numberOfPassengers, 0);
      },
      error: (error) => console.error('Error loading trip masters:', error)
    });
  }

  
}

/**

  stats = {
    totalBuses: 0,
    totalTrips: 0,
    totalTripMasters: 0,
    totalPassengers: 0
  };
  currentUser: User | null = null;
  buses: Bus[] = [];
  trips: Trip[] = [];
  tripMasters: TripMaster[] = [];

  loading = true;
  error = '';

  constructor(
    private authService: AuthService,
    private busService: BusService,
    private tripService: TripService,
    private tripMasterService: TripMasterService
  ) { }

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;

    // Load buses count
    this.busService.getAllBuses().subscribe({
      next: (buses) => {
        this.stats.totalBuses = buses.length;
      },
      error: (error) => {
        console.error('Failed to load buses', error);
      }
    });

    // Load trips count
    this.tripService.getAllTrips().subscribe({
      next: (trips) => {
        this.stats.totalTrips = trips.length;
      },
      error: (error) => {
        console.error('Failed to load trips', error);
      }
    });

    // Load trip masters and calculate total passengers
    this.tripMasterService.getAllTripMasters().subscribe({
      next: (tripMasters) => {
        this.stats.totalTripMasters = tripMasters.length;
        this.stats.totalPassengers = tripMasters.reduce((total, tm) => total + tm.numberOfPassengers, 0);
        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load trip masters', error);
        this.loading = false;
      }
    });
  }

  getCurrentUser() {
    return "user";
  }

 */