import { Component } from '@angular/core';
import {CommonModule} from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { TripService } from '../services/trip.service';
import { ToastService } from '../services/toast.service';
import { Trip,TripCreateModel,TripUpdateModel } from '../../models/Trip';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';

@Component({
  selector: 'app-trip',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './trip.component.html',
  styleUrl: './trip.component.css'
})
export class TripComponent {
  trips: Trip[] = [];
  currentTrip: TripCreateModel = this.getEmptyTrip();
  isEditMode = false;
  loading = false;
  saving = false;
  isAdmin=false;

  sortColumn: keyof Trip='nameOfTrip';
  sortDirection: 'asc'|'desc'='asc';

  currentPage: number=1;
  pageSize: number=5;
  totalPages: number=5;
  pagedTrips: Trip[]=[];
  pageNumbers: number[]=[]

  searchQuery:string='';
  filteredTrip: Trip[]=[];

  constructor(
    private tripService: TripService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.isAdmin=this.authService.isAdmin();
    this.loadTrips();
  }

  loadTrips() {
    this.loading = true;
    this.tripService.getAllTrips().subscribe({
      next: (data)=>{
        this.trips=data;
        this.filteredTrip=data;
        this.sortTrips();
        this.updatePagination();
        this.loading=false;
      },
      error:(e)=>{
        console.error(e);
      }
    })
  }
  hasSelectedTrips(): boolean {
    return this.trips.some(trip => trip.selected);
  }

  toggleSelectAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.trips.forEach(trip => trip.selected = checked);
    this.onSearchChange(); // Refresh pagedtripes if needed
  }

  isAllSelected(): boolean {
    return this.trips.every(trip => trip.selected);
  }

  onSelectionChange(event: any) {
    const selectedValue = event.target.checked;  // Get the checked state
  
    // Update the selected property for the trip
    const tripId = event.target.value;
    const trip = this.trips.find(t => t.tripId === tripId);
    if (trip) {
      trip.selected = selectedValue;
    }
  
    // Optionally, you may want to filter or update pagination here as needed
    this.updatePagination();
  }

  deleteSelectedTrips() {
    const selectedBusIds = this.trips.filter(b => b.selected).map(b => b.tripId);

    if (selectedBusIds.length === 0) return;

    if (confirm(`Are you sure you want to delete ${selectedBusIds.length} trips?`)) {
      this.tripService.deleteMultipleTrips(selectedBusIds).subscribe({
        next: () => {
          // Remove deleted buses from the UI
          this.trips = this.trips.filter(b => !selectedBusIds.includes(b.tripId));
          this.toastService.show(`${selectedBusIds.length} buses deleted successfully.`, 'success');
          this.filteredTrip = [...this.trips];
          this.updatePagination();
        },
        error: (err) => {
          console.error('Error deleting multiple buses:', err);
          this.toastService.show('Failed to delete selected buses.', 'error');
        }
      });
    }
  }

  onSearchChange() {
    const query = this.searchQuery.trim().toLowerCase();

    if (query === '') {
      this.filteredTrip = this.trips;  // Show all buses if query is empty
    } else {
      const numericQuery = query;  // Keep the query as string for comparison

      this.filteredTrip = this.trips.filter(trip => {
        // Convert integer fields to string for comparison
        const tripname = trip.nameOfTrip.toLowerCase();
        const tripStartingLocation = trip.startingLocation.toLowerCase();
        const tripDestinationLocation = trip.destinationLocation.toLowerCase();
        const tripDurationOfTrip = trip.durationOfTrip.toString().toLowerCase();  // Convert capacity to string
        const tripCostOfTrip = trip.costOfTrip.toString().toLowerCase();  // Convert modelYear to string

        // Check if registration, manufacturer, or fuelType match the query
        const matchestripname = tripname.includes(query);
        const matchestripStartingLocation = tripStartingLocation.includes(query);
        const matchestripDestinationLocation = tripDestinationLocation.includes(query);

        // For numeric fields, check the query as string
        const matchestripDurationOfTrip = tripDurationOfTrip.includes(numericQuery);
        const matchestripCostOfTrip= tripCostOfTrip.includes(numericQuery);

        return matchestripname || matchestripStartingLocation || matchestripDestinationLocation || matchestripDurationOfTrip || matchestripCostOfTrip;
      });
    }

    this.updatePagination();  // Update pagination after filtering
  }

  updatePagination() {
    // Calculate total pages based on total number of filtered buses and pageSize
    this.totalPages = Math.ceil(this.filteredTrip.length / this.pageSize);
    this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1); // Create an array of page numbers
    this.updatePagedBuses();  // Make sure we update the displayed buses after pagination
    console.log('Pagination updated:', this.totalPages, 'pages available');
  }  

  updatePagedBuses() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    console.log(`Displaying buses from index ${startIndex} to ${endIndex}`);

    this.pagedTrips = this.filteredTrip.slice(startIndex, endIndex);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagedBuses();
  }

  sortTrips() {
    if (!this.sortColumn) return;

    // Sort buses based on the column and direction
    this.filteredTrip.sort((a, b) => {
      let compareA = a[this.sortColumn];
      let compareB = b[this.sortColumn];

      if (typeof compareA === 'string' && typeof compareB === 'string') {
        compareA = compareA.toLowerCase();
        compareB = compareB.toLowerCase();
      }

      if (compareA !== undefined && compareB !== undefined) {
        // Then update the comparison accordingly:
        if (compareA < compareB) {
          return this.sortDirection === 'asc' ? -1 : 1;
        } else if (compareA > compareB) {
          return this.sortDirection === 'asc' ? 1 : -1;
        }
      }
      return 0;
    });
    this.updatePagedBuses();
  }

  toggleSort(column: keyof Trip) {
    if (this.sortColumn === column) {
      // If the column is already sorted, toggle the direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // If it's a new column, set the sorting direction to ascending by default
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortTrips(); // Sort after toggling
  }

  openAddModal() {
    if(this.isAdmin){
      this.isEditMode = false;
      this.currentTrip = this.getEmptyTrip();
    }
  }

  editTrip(trip: Trip) {
    if(this.isAdmin){
      this.currentTrip = { ...trip } as TripUpdateModel;
      this.isEditMode = true;
    }
  }

  saveTrip(form: any) {
    if (form.valid) {
      this.saving = true;

      if (this.isEditMode) {
        const updatedBus: TripUpdateModel = { ...this.currentTrip } as TripUpdateModel;

        form.controls['nameOfTrip'].markAsTouched();
      form.controls['startingLocation'].markAsTouched();
      form.controls['destinationLocation'].markAsTouched();
      form.controls['durationOfTrip'].markAsTouched();
      form.controls['costOfTrip'].markAsTouched();

        this.tripService.updateTrip(updatedBus.tripId, updatedBus).subscribe({
          next: (updatedBusResponse) => {
            const index = this.trips.findIndex((b) => b.tripId === updatedBusResponse.tripId);
            if (index > -1) {
              this.trips[index] = updatedBusResponse;
              this.sortTrips(); // Update bus in list with response from backend
            }
            this.saving = false;
            this.currentTrip = this.getEmptyTrip();

            this.toastService.show('Trip updated successfully!', 'success');
          },
          error: (e) => {
            // Handle error - reset form and show message
            this.saving = false;

            if (e.status === 409) {
              // Handle the duplicate entry error
              this.toastService.show(e.error.message, 'error');
            } else {
              console.error('Error updating trip', e);
              this.toastService.show('An error occurred while updating the trip.', 'error');
            }

            // Reset the form after error
            this.formReset(form);

            this.currentTrip = this.getEmptyTrip();  // Reset bus object as well
          }
        });
      } else {
        const newTrip: TripCreateModel = { ...this.currentTrip } as TripCreateModel;

        this.tripService.createTrip(newTrip).subscribe({
          next: (newTripResponse) => {
            this.trips.push(newTripResponse);
            this.sortTrips() // Add the new bus to the list
            this.saving = false;
            this.currentTrip = this.getEmptyTrip();

            this.toastService.show('Trip added successfully!', 'success');
          },
          error: (e) => {
            this.saving = false;
            if (e.status === 409) {
              // Handle the duplicate entry error
              this.toastService.show(e.error.message, 'error');
            } else {
              console.error('Error creating trip', e);
              this.toastService.show('An error occurred while adding the trip.', 'error');
            }
            this.formReset(form);
            this.currentTrip = this.getEmptyTrip();
          }
        });

        // Reset form for new bus after submission (optional)
        this.formReset(form);
      }

      const modal = document.getElementById('tripModal');
        if (modal) {
          const bsModal = (window as any).bootstrap.Modal.getInstance(modal);
          if (bsModal) {
            bsModal.hide();
          }
        }
    }
  }
  formReset(form: any) {
    form.resetForm();
    Object.keys(form.controls).forEach(controlName => {
      const control = form.controls[controlName];
      control.markAsPristine();  // Mark all controls as pristine
      control.markAsUntouched(); // Mark all controls as untouched
      control.updateValueAndValidity(); // Revalidate after resetting
    });
  }

  deleteTrip(tripId: number) {
    if (this.isAdmin && confirm('Are you sure you want to delete this trip?')) {
      this.tripService.deleteTrip(tripId).subscribe({
        next: () => {
          const index = this.trips.findIndex((b) => b.tripId === tripId);
          if (index > -1) {
            this.trips.splice(index, 1); // Remove bus from the list
          }
          this.filteredTrip = [...this.trips];
          this.updatePagination();
          this.toastService.show('Trip deleted successfully!', 'success');
        },
        error: (e) => {
          console.error('Error deleting trip', e);
        }
      });
    }
  }

  logout() {
    this.authService.logout();
  }

  private getEmptyTrip(): TripCreateModel {
    return {
      nameOfTrip: '',
      startingLocation: '',
      destinationLocation: '',
      durationOfTrip: 0,
      costOfTrip: 0
    };
  }
  exportToPDF() {
    const doc = new jsPDF();
  
    // Title of the document
    doc.setFontSize(16);
    doc.text('Trips Report', 14, 20);
  
    // Prepare table data
    const row =this.trips.map(trip => [
      trip.nameOfTrip,
      trip.startingLocation,
      trip.destinationLocation,
      trip.durationOfTrip,
      trip.costOfTrip
    ]);
    
  
    // Add table using autoTable
    autoTable(doc, {
      startY: 30, // Start the table after the title
      head : [['Name Of Trip', 'Starting Location', 'Destination Location', 'Duration Of Trip', 'Cost Of Trip']],
      body: row,
      theme: 'striped',
      headStyles: { fillColor: [0, 153, 255] },
      margin: { horizontal: 10 },
    });
  
    // Save the PDF
    doc.save('trips.pdf');
  }
  
}

