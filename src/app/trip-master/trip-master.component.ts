import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { TripMasterService } from '../services/trip-master.service'; // New service for trip-masters
import { ToastService } from '../services/toast.service';
import { TripMaster, TripMasterCreateModel, TripMasterUpdateModel } from '../../models/TripMaster';
import { TripService } from '../services/trip.service';
import { BusService } from '../services/bus.service'; // New service for buses
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
@Component({
  selector: 'app-trip-master',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trip-master.component.html',
  styleUrls: ['./trip-master.component.css']
})
export class TripMasterComponent {
  tripMasters: TripMaster[] = [];
  currentTripMaster: TripMasterCreateModel = this.getEmptyTripMaster();
  isEditMode = false;
  loading = false;
  saving = false;
  isAdmin = false;
  busCapacity=0;

  sortColumn: keyof TripMaster = 'tripDate';
  sortDirection: 'asc' | 'desc' = 'asc';

  currentPage: number = 1;
  pageSize: number = 4;
  totalPages: number = 5;
  pagedTripMasters: TripMaster[] = [];
  pageNumbers: number[] = [];

  searchQuery: string = '';
  filteredTripMasters: TripMaster[] = [];

  trips: any[] = []; // Trip list for the select dropdown
  buses: any[] = []; // Bus list for the select dropdown

  constructor(
    private tripMasterService: TripMasterService,
    private tripService: TripService,
    private busService: BusService,
    private authService: AuthService,
    private toastService: ToastService
  ) { }

  ngOnInit() {
    this.isAdmin = this.authService.isAdmin();
    this.loadTripMasters();
    this.loadTrips();
    this.loadBuses();
  }

  onBusSelect(id: number) {
    const selectedBus = this.buses.find(bus => bus.busId === Number(id));
    console.log(selectedBus)
    if (selectedBus) {
      this.busCapacity = selectedBus.capacity; // Update bus capacity
    }
  }

  // Use this function when the bus is selected in the form
  onBusChange(event: any) {
    const busId = event.target.value;
    // console.log(busId);
    this.onBusSelect(busId);
  }

  loadTripMasters() {
    this.loading = true;
    // Assuming you have services to fetch trips and buses
    this.tripMasterService.getAllTripMasters().subscribe({
      next: (data) => {
        this.tripMasters = data;

        // Fetch all trips and buses (Assuming you have these methods)
        this.busService.getAllBuses().subscribe(buses => {
          this.tripService.getAllTrips().subscribe(trips => {

            // Merge bus and trip data into tripMaster objects
            this.tripMasters = this.tripMasters.map(tm => {
              const bus = buses.find(bus => bus.busId === tm.busId);
              const trip = trips.find(trip => trip.tripId === tm.tripId);

              return {
                ...tm,           // Spread original trip master data
                bus: bus,        // Add bus data
                trip: trip       // Add trip data
              };
            });

            this.filteredTripMasters = this.tripMasters;
            this.updatePagination();
            this.loading = false;
          });
        });
      },
      error: (e) => {
        console.error(e);
        this.loading = false;
      }
    });

  }

  loadTrips() {
    this.tripService.getAllTrips().subscribe({
      next: (data) => {
        this.trips = data;
        console.log('Trips:', this.trips);
      },
      error: (e) => {
        console.error(e);
      }
    });
  }

  loadBuses() {
    this.busService.getAllBuses().subscribe({
      next: (data) => {
        this.buses = data;
        console.log('Buses:', this.buses);
      },
      error: (e) => {
        console.error(e);
      }
    });
  }

  openAddModal() {
    if (this.isAdmin) {
      this.isEditMode = false;
      this.currentTripMaster = this.getEmptyTripMaster();

      this.busService.getAllBuses().subscribe(buses => {
        this.buses = buses;
      });
    
      this.tripService.getAllTrips().subscribe(trips => {
        this.trips = trips;
      });
    }
  }

    getBusCapacity(): number {
      // Check if a bus is selected in the form (either adding or editing)
      const selectedBus = this.buses.find(bus => bus.busId === this.currentTripMaster.busId);
      return selectedBus ? selectedBus.capacity : 0;  // Returns 0 if no bus is selected
    
  }
  editTripMaster(tripMaster: TripMaster) {
    if (this.isAdmin) {
      this.isEditMode = true;
  
      // Directly assign to currentTripMaster with the correct type
      this.currentTripMaster = {...tripMaster} as TripMasterUpdateModel;
      // console.log(this.tripMasters);
      // console.log(this.pagedTripMasters);
      // console.log(tripMaster.tripMasterId)
      this.busService.getAllBuses().subscribe(buses => {
        this.buses = buses;
      });
    
      this.tripService.getAllTrips().subscribe(trips => {
        this.trips = trips;
      });
    }
  }
  

  saveTripMaster(form: any) {
    if (form.valid) {
      this.saving = true;
  
      // Find the selected bus and trip immediately
      const selectedBus = this.buses.find(bus => bus.busId === Number(this.currentTripMaster.busId));
      const selectedTrip = this.trips.find(trip => trip.tripId === Number(this.currentTripMaster.tripId));
      
      // Check if both bus and trip are valid
      if (!selectedBus || !selectedTrip) {
        this.toastService.show('Please select a valid bus and trip.', 'error');
        this.saving = false;
        return;
      }
  
      // Include bus and trip details in the TripMaster data
      const tripMasterData = {
        ...this.currentTripMaster,
        bus: selectedBus,
        trip: selectedTrip
      };
  
      if (this.isEditMode) {
        const updatedTripMaster: TripMasterUpdateModel = {...this.currentTripMaster} as TripMasterUpdateModel;
        this.tripMasterService.updateTripMaster(updatedTripMaster.tripMasterId, updatedTripMaster).subscribe({
          next: (updatedTripMasterResponse) => {
            // Update the tripMasters array with the updated trip master
            const index = this.tripMasters.findIndex(tm => tm.tripMasterId === updatedTripMasterResponse.tripMasterId);
            if (index > -1) {

              this.tripMasters[index] = {...updatedTripMasterResponse,bus:selectedBus};
            }

            // Reapply the sort to ensure the list stays ordered
            this.sortTripMasters();
  
            // Update pagination
            this.saving = false;
            this.currentTripMaster = this.getEmptyTripMaster();
  
            this.toastService.show('Trip Master updated successfully!', 'success');
          },
          error: (e) => {
            this.saving = false;
            console.error('Error updating trip master', e);
            this.toastService.show('An error occurred while updating the trip master.', 'error');
            this.formReset(form);
            this.currentTripMaster = this.getEmptyTripMaster();
          }
        });
      } else {
        const newTripMaster: TripMasterCreateModel = { ...tripMasterData };
  
        this.tripMasterService.createTripMaster(newTripMaster).subscribe({
          next: (newTripMasterResponse) => {
            // Immediately update the tripMasters array with the new record
            this.tripMasters.push({...newTripMasterResponse,bus:selectedBus,trip:selectedTrip});
            console.log(this.tripMasters);
  
            // Reapply the sort to ensure the list stays ordered
            this.sortTripMasters();
  
            // Update pagination
            this.updatePagination();
  
            this.saving = false;
            this.currentTripMaster = this.getEmptyTripMaster();
  
            this.toastService.show('Trip Master added successfully!', 'success');
          },
          error: (e) => {
            this.saving = false;
            console.error('Error creating trip master', e);
            this.toastService.show('An error occurred while adding the trip master.', 'error');
            this.formReset(form);
            this.currentTripMaster = this.getEmptyTripMaster();
          }
        });
  
        // Reset form after submission (optional)
        this.formReset(form);
      }
  
      // Hide the modal
      const modal = document.getElementById('tripMasterModal');
      if (modal) {
        const bsModal = (window as any).bootstrap.Modal.getInstance(modal);
        if (bsModal) {
          bsModal.hide();
        }
      }
    }
  }

  deleteTripMaster(id: number) {
    if (this.isAdmin && confirm('Are you sure you want to delete this trip master?')) {
      this.tripMasterService.deleteTripMaster(id).subscribe({
        next: () => {
          const index = this.tripMasters.findIndex((tm) => tm.tripMasterId === id);
          if (index > -1) {
            this.tripMasters.splice(index, 1); // Remove trip master from the list
          }
          this.filteredTripMasters = [...this.tripMasters];
          this.updatePagination();
          this.toastService.show('Trip Master deleted successfully!', 'success');
        },
        error: (e) => {
          console.error('Error deleting trip master', e);
        }
      });
    }
  }

  hasSelectedTripMasters(): boolean {
    return this.tripMasters.some(tm => tm.selected);
  }

  toggleSelectAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.tripMasters.forEach(tm => tm.selected = checked);
    this.updatePagination(); // Refresh pagedTripMasters if needed
  }
  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString();
  }

  isAllSelected(): boolean {
    return this.tripMasters.every(tm => tm.selected);
  }

  onSelectionChange(event: any) {
    const selectedValue = event.target.checked; // Get the checked state

    const tripMasterId = event.target.value;
    const tripMaster = this.tripMasters.find(tm => tm.tripMasterId === tripMasterId);
    if (tripMaster) {
      tripMaster.selected = selectedValue;
    }

    this.updatePagination();
  }

  deleteSelectedTripMasters() {
    const selectedTripIds = this.tripMasters.filter(b => b.selected).map(b => b.tripMasterId);
  
    if (selectedTripIds.length === 0) return;
  
    if (confirm(`Are you sure you want to delete ${selectedTripIds.length} trip masters?`)) {
      this.tripMasterService.deleteMultipleTripMasters(selectedTripIds).subscribe({
        next: () => {
          // Remove deleted trip masters from the list immediately
          this.tripMasters = this.tripMasters.filter(tm => !selectedTripIds.includes(tm.tripMasterId));
  
          // Also update filteredTripMasters to ensure UI reflects the change
          this.filteredTripMasters = [...this.tripMasters];
          
          // Reapply pagination after deletion
          this.updatePagination();
  
          // Show success toast message
          this.toastService.show(`${selectedTripIds.length} trip masters deleted successfully.`, 'success');
        },
        error: (err: any) => {
          console.error('Error deleting multiple trip masters:', err);
          this.toastService.show('Failed to delete selected trip masters.', 'error');
        }
      });
    }
  }
  


  onSearchChange() {
    const query = this.searchQuery.trim().toLowerCase();

    if (query === '') {
      this.filteredTripMasters = this.tripMasters;  // Show all trip-masters if query is empty
    } else {
      this.filteredTripMasters = this.tripMasters.filter(tm => {
        const tripDate = tm.tripDate.toLowerCase();
        const conductorName = tm.conductorName.toLowerCase();
        const driverName = tm.driverName.toLowerCase();
        const tripname=tm.trip?.nameOfTrip.toLowerCase();
        const busRegistration = tm.bus?.registrationNumber.toLowerCase();
        const busManufacturer = tm.bus?.manufacturer.toLowerCase();

        return busManufacturer?.includes(query)||busRegistration?.includes(query)||tripname?.includes(query)||tripDate.includes(query) || conductorName.includes(query) || driverName.includes(query);
      });
    }

    this.updatePagination();
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredTripMasters.length / this.pageSize);
    this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1); // Create page numbers array
    this.updatePagedTripMasters();  // Make sure we update the displayed tripMasters after pagination
  }

  updatePagedTripMasters() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.pagedTripMasters = this.filteredTripMasters.slice(startIndex, endIndex);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagedTripMasters();
  }

  sortTripMasters() {
    if (!this.sortColumn) return;

    this.filteredTripMasters.sort((a, b) => {
      let compareA = a[this.sortColumn];
      let compareB = b[this.sortColumn];

      if (typeof compareA === 'string' && typeof compareB === 'string') {
        compareA = compareA.toLowerCase();
        compareB = compareB.toLowerCase();
      }

      if (compareA !== undefined && compareB !== undefined) {
        return compareA < compareB ? (this.sortDirection === 'asc' ? -1 : 1) : (this.sortDirection === 'asc' ? 1 : -1);
      }
      return 0;
    });

    this.updatePagedTripMasters();
  }

  // sortTripMasters() {
  //   if (!this.sortColumn) return;
  
  //   this.filteredTripMasters.sort((a, b) => {
  //     let compareA = a[this.sortColumn];
  //     let compareB = b[this.sortColumn];
  
  //     // If the column is 'tripDate', convert the date strings to Date objects for accurate comparison
  //     if (this.sortColumn === 'tripDate') {
  //       compareA = new Date(a[this.sortColumn]).getTime();
  //       compareB = new Date(b[this.sortColumn]).getTime();
  //     } else if (typeof compareA === 'string' && typeof compareB === 'string') {
  //       // Handle string comparison for other fields (e.g., names)
  //       compareA = compareA.toLowerCase();
  //       compareB = compareB.toLowerCase();
  //     }
  
  //     if (compareA !== undefined && compareB !== undefined) {
  //       // Compare based on the sort direction
  //       return compareA < compareB 
  //         ? (this.sortDirection === 'asc' ? -1 : 1) 
  //         : (this.sortDirection === 'asc' ? 1 : -1);
  //     }
  //     return 0;
  //   });
  
  //   this.updatePagedTripMasters();
  // }
  

  toggleSort(column: keyof TripMaster) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortTripMasters();
  }

  formReset(form: any) {
    form.resetForm();
    Object.keys(form.controls).forEach(controlName => {
      const control = form.controls[controlName];
      control.markAsPristine();
      control.markAsUntouched();
      control.updateValueAndValidity();
    });
  }

  private getEmptyTripMaster(): TripMasterCreateModel {
    return {
      busId: 0,
      tripId: 0,
      numberOfPassengers: 0,
      tripDate: '',
      conductorName: '',
      driverName: ''
    };
  }

  formatDateCsv(date: Date): string {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(date).toLocaleDateString(undefined, options);
  }
  exportToPDF() {
    const doc = new jsPDF();
  
    // Title of the document
    doc.setFontSize(16);
    doc.text('Trip Assignment Report', 14, 20);
  
    // Prepare table data
    const rows = this.tripMasters.map(tm => [
      tm.trip?.nameOfTrip || 'Unknown Trip',
      `${tm.bus?.registrationNumber} (${tm.bus?.manufacturer})`,
      this.formatDate(tm.tripDate),
      tm.numberOfPassengers,
      tm.driverName,
      tm.conductorName
    ]);
  
    // Add table using autoTable
    autoTable(doc, {
      startY: 30, // Start the table after the title
      head: [['Trip', 'Bus', 'Date', 'Passengers', 'Driver', 'Conductor']],
      body: rows,
      theme: 'striped',
      headStyles: { fillColor: [0, 153, 255] },
      margin: { horizontal: 10 },
    });
  
    // Save the PDF
    doc.save('trip_assignments.pdf');
  }
}
