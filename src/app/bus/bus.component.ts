import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Bus, BusCreateModel, BusUpdateModel } from '../../models/Bus';
import { ToastService } from '../services/toast.service';
import { BusService } from '../services/bus.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';

@Component({
  selector: 'app-bus',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bus.component.html',
  styleUrls: ['./bus.component.css']
})
export class BusComponent implements OnInit {
  buses: Bus[] = [];
  currentBus: BusCreateModel | BusUpdateModel = this.getEmptyBus();
  isEditMode = false;
  loading = false;
  saving = false;
  currentYear = new Date().getFullYear();
  isAdmin = false;

  sortColumn: keyof Bus = 'registrationNumber';
  sortDirection: 'asc' | 'desc' = 'asc'; // Sorting direction

  currentPage: number = 1;
  pageSize: number = 5; // Number of buses to show per page
  totalPages: number = 5; // Total number of pages
  pagedBuses: Bus[] = []; // Buses to be displayed on the current page
  pageNumbers: number[] = []; // Array to hold page numbers

  searchQuery: string = '';
  filteredBuses: Bus[] = [];

  constructor(
    private busService: BusService,
    private authService: AuthService,
    private toastService: ToastService
  ) { }

  ngOnInit() {
    this.isAdmin = this.authService.isAdmin();  // Check if the current user is an Admin
    this.loadBuses();
  }


  loadBuses() {
    this.loading = true;
    this.busService.getAllBuses().subscribe({
      next: (data:any) => {
        this.buses = data;
        this.filteredBuses = data;
        this.sortBuses();
        this.updatePagination();
        this.loading = false;
      },
      error: (e:any) => console.error(e)
    });
  }

  // Check if any buses are selected
  hasSelectedBuses(): boolean {
    return this.buses.some(bus => bus.selected);
  }

  // Select or deselect all
  toggleSelectAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.buses.forEach(bus => bus.selected = checked);
    this.onSearchChange(); // Refresh pagedBuses if needed
  }

  // Helper to check if all visible buses are selected
  isAllSelected(): boolean {
    return this.buses.every(bus => bus.selected);
  }

  // Called when a single bus checkbox is toggled
  onSelectionChange(event: any) {
    const selectedValue = event.target.checked;  // Get the checked state
  
    // Update the selected property for the bus
    const busId = event.target.value;
    const bus = this.buses.find(b => b.busId === busId);
    if (bus) {
      bus.selected = selectedValue;
    }
  
    // Optionally, you may want to filter or update pagination here as needed
    this.updatePagination();
  }
  

  deleteSelectedBuses() {
    const selectedBusIds = this.buses.filter(b => b.selected).map(b => b.busId);

    if (selectedBusIds.length === 0) return;

    if (confirm(`Are you sure you want to delete ${selectedBusIds.length} buses?`)) {
      this.busService.deleteMultipleBuses(selectedBusIds).subscribe({
        next: () => {
          // Remove deleted buses from the UI
          this.buses = this.buses.filter(b => !selectedBusIds.includes(b.busId));
          this.toastService.show(`${selectedBusIds.length} buses deleted successfully.`, 'success');
          this.filteredBuses = [...this.buses];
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
      this.filteredBuses = this.buses;  // Show all buses if query is empty
    } else {
      const numericQuery = query;  // Keep the query as string for comparison

      this.filteredBuses = this.buses.filter(bus => {
        // Convert integer fields to string for comparison
        const busRegistration = bus.registrationNumber.toLowerCase();
        const busManufacturer = bus.manufacturer.toLowerCase();
        const busFuelType = bus.fuelType.toLowerCase();
        const busCapacity = bus.capacity.toString().toLowerCase();  // Convert capacity to string
        const busModelYear = bus.modelYear.toString().toLowerCase();  // Convert modelYear to string

        // Check if registration, manufacturer, or fuelType match the query
        const matchesRegistration = busRegistration.includes(query);
        const matchesManufacturer = busManufacturer.includes(query);
        const matchesFuelType = busFuelType.includes(query);

        // For numeric fields, check the query as string
        const matchesCapacity = busCapacity.includes(numericQuery);
        const matchesModelYear = busModelYear.includes(numericQuery);

        return matchesRegistration || matchesManufacturer || matchesFuelType || matchesCapacity || matchesModelYear;
      });
    }

    this.updatePagination();  // Update pagination after filtering
  }




  updatePagination() {
    // Calculate total pages based on total number of filtered buses and pageSize
    this.totalPages = Math.ceil(this.filteredBuses.length / this.pageSize);
    this.pageNumbers = Array.from({ length: this.totalPages }, (_, i) => i + 1); // Create an array of page numbers
    this.updatePagedBuses();  // Make sure we update the displayed buses after pagination
    console.log('Pagination updated:', this.totalPages, 'pages available');
  }

  updatePagedBuses() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    console.log(`Displaying buses from index ${startIndex} to ${endIndex}`);

    this.pagedBuses = this.filteredBuses.slice(startIndex, endIndex);
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagedBuses();
  }


  sortBuses() {
    if (!this.sortColumn) return;

    // Sort buses based on the column and direction
    this.filteredBuses.sort((a, b) => {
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

  // Toggle sorting
  toggleSort(column: keyof Bus) {
    if (this.sortColumn === column) {
      // If the column is already sorted, toggle the direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // If it's a new column, set the sorting direction to ascending by default
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortBuses(); // Sort after toggling
  }


  openAddModal() {
    if (this.isAdmin) {
      this.isEditMode = false;
      this.currentBus = this.getEmptyBus(); // Create an empty bus object for creating new bus
    }
  }

  editBus(bus: Bus) {
    if (this.isAdmin) {
      this.isEditMode = true;
      this.currentBus = { ...bus } as BusUpdateModel;
    }
  }

  saveBus(form: any) {
    if (form.valid) {
      this.saving = true;

      if (this.isEditMode) {
        const updatedBus: BusUpdateModel = { ...this.currentBus } as BusUpdateModel;

        this.busService.updateBus(updatedBus.busId, updatedBus).subscribe({
          next: (updatedBusResponse) => {
            const index = this.buses.findIndex((b) => b.busId === updatedBusResponse.busId);
            if (index > -1) {
              this.buses[index] = updatedBusResponse;
              this.sortBuses(); // Update bus in list with response from backend
            }
            this.saving = false;
            this.currentBus = this.getEmptyBus();

            this.toastService.show('Bus updated successfully!', 'success');
          },
          error: (e) => {
            // Handle error - reset form and show message
            this.saving = false;

            if (e.status === 409) {
              // Handle the duplicate entry error
              this.toastService.show(e.error.message, 'error');
            } else {
              console.error('Error updating bus', e);
              this.toastService.show('An error occurred while updating the bus.', 'error');
            }

            // Reset the form after error
            this.formReset(form);

            this.currentBus = this.getEmptyBus();  // Reset bus object as well
          }
        });
      } else {
        const newBus: BusCreateModel = { ...this.currentBus } as BusCreateModel;

        this.busService.createBus(newBus).subscribe({
          next: (newBusResponse) => {
            this.buses.push(newBusResponse);
            this.sortBuses() // Add the new bus to the list
            this.saving = false;
            this.currentBus = this.getEmptyBus();

            this.toastService.show('Bus added successfully!', 'success');
          },
          error: (e) => {
            this.saving = false;
            if (e.status === 409) {
              // Handle the duplicate entry error
              this.toastService.show(e.error.message, 'error');
            } else {
              console.error('Error creating bus', e);
              this.toastService.show('An error occurred while adding the bus.', 'error');
            }
            this.formReset(form);
            this.currentBus = this.getEmptyBus();
          }
        });

        // Reset form for new bus after submission (optional)
        this.formReset(form);
      }

      const modal = document.getElementById('busModal');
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
  deleteBus(busId: number) {
    if (this.isAdmin && confirm('Are you sure you want to delete this bus?')) {
      this.busService.deleteBus(busId).subscribe({
        next: () => {
          const index = this.buses.findIndex((b) => b.busId === busId);
          if (index > -1) {
            this.buses.splice(index, 1); // Remove bus from the list
          }
          this.filteredBuses=[...this.buses];
          this.updatePagination();
          this.toastService.show('Bus deleted successfully!', 'success');
        },
        error: (e) => {
          console.error('Error deleting bus', e);
        }
      });
    }
  }

  private getEmptyBus(): BusCreateModel {
    return {
      registrationNumber: '',
      fuelType: '',
      capacity: 0,
      modelYear: this.currentYear,
      manufacturer: ''
    };
  }

  exportToPDF() {
    const doc = new jsPDF();
  
    // Title of the document
    doc.setFontSize(16);
    doc.text('Buses Report', 14, 20);
    
    const row =this.buses.map(bus=> [
      bus.registrationNumber,
      bus.manufacturer,
      bus.fuelType,
      bus.capacity,
      bus.modelYear
    ]);
    
  
    // Add table using autoTable
    autoTable(doc, {
      startY: 30, // Start the table after the title
      head : [['Registration Number', 'Manufacturer', 'Fuel Type', 'Capacity', 'Model Year']],
      body: row,
      theme: 'striped',
      headStyles: { fillColor: [0, 153, 255] },
      margin: { horizontal: 10 },
    });
  
    // Save the PDF
    doc.save('buses.pdf');
  }

}


