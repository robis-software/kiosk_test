import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { HttpService } from '../http.service';
import { ToastrService } from 'ngx-toastr';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NzModalService } from 'ng-zorro-antd/modal';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { ModalComponent } from '../components/modal/modal.component';
import { CdkOverlayOrigin } from '@angular/cdk/overlay';
import { Popover } from 'primeng/popover';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Subscription, switchMap, timer } from 'rxjs';
import { ReusableGridComponent } from '../components/reusable-grid/reusable-grid.component';

@Component({
  selector: 'app-home-screen',
  templateUrl: './home-screen.component.html',
  styleUrl: './home-screen.component.css',
})
export class HomeScreenComponent implements OnInit, OnDestroy {
  @ViewChild('passwordInput') passwordInput!: ElementRef;
  @ViewChild('opPanel') opPanel!: OverlayPanel;
  @ViewChild('op') op!: Popover;
  @ViewChild(ReusableGridComponent) gridComponent!: ReusableGridComponent;
  @ViewChild('emptySkidGrid') emptySkidGrid?: ReusableGridComponent;
  @ViewChild('ncmrGrid') ncmrGrid?: ReusableGridComponent;

  Dropform: FormGroup;
  Pickform: FormGroup;
  RemoveFilledForm: FormGroup;
  passwordForm: FormGroup;
  Homeform: FormGroup;
  Startform: FormGroup;
  ArrLocation: any = [];
  MixerList: any = [];
  button: boolean = true;
  validation: boolean = false;
  confirmation!: FormGroup;
  wrongPassword = false;
  FilledLocLoad = true;
  selectedToggle: 'drop' | 'pick' | null = null;
  showPassword: boolean = false;
  showPickDropModal = false;
  activeTab = 0; // 0 = Pick, 1 = Drop
  dropEnabled = false;
  numberList: any[] = [];
  numberRows: any[][] = [];
  selectedNumbers: number[] = [];
  selectedItem: any = null;
  mixerOptions = [9, 10, 'Parking / Maintainence'];
  homeOptions = [9, 10, 'CallPoint'];
  skidOptions = ['CP1'];
  SelectedFilledLocations: any[] = []; // make this an array
  SelectedLocations: any = null;
  showModal = false;
  nextbtn: boolean = false;
  mixer: String = 'Mixer Location';
  onStart: boolean = false;
  callBack: boolean = false;
  isShowLocalization: boolean = false;
  showDropdownFor: any = null;
  showPickModal = false;
  showDropModal = false;
  FilledLocations: any[] = [];
  selectedLocation: string | null = null;
  dropdownSelections: { [key: string]: string } = {}; // key = loc.value
  locations: any;
  dropdownOptions: boolean = false;
  status: boolean = false;
  private dataSubscription!: Subscription;
  Pauseform: FormGroup;
  removeBtn: boolean = false;
  emptySkid: boolean = false;
  selectedGrid: string | null = null;
  selectedCellId: number | null = null;
  showSkidPopup = false;
  yellowCellId: any;
  dropskid: any;
  locationData: any;
  ncmrLocationData: any;
  emptySkidLocationData: any;
  skid: boolean = false;
  emptyLoc: boolean = false;
  ncmrLoc: boolean = false;
  // locationData = {locations:[
  //   {location: 1, filled: false},
  //   {location: 4, filled: true},
  // ]}

  statusMessage = {
    pick: 'Pick',
    drop: 'Drop',
    fromLocation: 'h2',
    toLocation: 'h5',
    progress: 'In Progress',
  };
  nextMessage = {
    pick: 'Pick',
    drop: 'Drop',
    fromLocation: 'h2',
    toLocation: 'h5',
    progress: 'Yet to Start',
  };
  dropLocation: number | null = null;

  constructor(
    private router: Router,
    private cookieService: CookieService,
    private fb: FormBuilder,
    private ApiData: HttpService,
    private toastr: ToastrService,
    private modal: NzModalService,
    private cdr: ChangeDetectorRef
  ) {
    this.Dropform = new FormGroup({
      location: new FormControl('', [Validators.required]),
      // action: new FormControl('', [Validators.required]),
    });
    this.Pickform = new FormGroup({
      mixer: new FormControl('', [Validators.required]),
      // action: new FormControl(''),
    });
    this.Homeform = new FormGroup({
      home: new FormControl('', [Validators.required]),
    });
    this.RemoveFilledForm = new FormGroup({
      value: new FormControl(''),
    });
    this.passwordForm = this.fb.group({
      password: ['', Validators.required],
    });
    this.Startform = new FormGroup({
      start: new FormControl('', [Validators.required]),
    });
    this.Pauseform = new FormGroup({
      enable: new FormControl(''),
    });
  }

  ngOnInit(): void {
    // this.onStart = false;
    this.InputData();
    this.RemoveFilledForm.get('value')?.valueChanges.subscribe(
      (checked: boolean) => {
        this.OnRemove(checked);
      }
    );
    // Generate 1 to 20 with status = false (not filled initially)
    this.numberList = Array.from({ length: 20 }, (_, i) => ({
      value: i + 1,
      status: false, // true = filled (green), false = empty
    }));

    this.numberRows = this.chunk(this.numberList, 5);
    // Load state from sessionStorage on component init
    // const savedState = sessionStorage.getItem('onStartState');
    // this.onStart = savedState ? JSON.parse(savedState) : false;
    this.startPolling();
  }

  updateCellsFromServer(index: number, enable: boolean) {
    // this.locationData = { locations:{location:'23', filled: true}};
  }

  clearSelection() {
    this.selectedCellId = null;
    this.updateCellColors();
  }

  updateCellColors() {}

  // handleSelectedCell(cellId: number | null, gridType: string) {
  //   // Clear previous selection if switching grids
  //   if (this.selectedGrid && this.selectedGrid !== gridType) {
  //     this.clearSelectionInOtherGrid(this.selectedGrid);
  //   }

  //   this.selectedGrid = gridType;
  //   this.selectedCellId = cellId;

  //   if (cellId) {
  //     const prefix = gridType === 'empty-skid' ? 'CP' : 'S';
  //     const cellName = `${prefix}${cellId.toString().padStart(2, '0')}`;
  //     this.Dropform.get('location')?.setValue(cellName);
  //   } else {
  //     this.Dropform.get('location')?.setValue(null);
  //   }
  // }

  handleSelectionChanged(event: {
    cellId: number | null;
    gridId: string;
    selectedFilledCells: number[];
    selectedUnfilledCell: number | null;
  }) {
    const { gridId, selectedFilledCells, selectedUnfilledCell } = event;

    // Clear selection in the other grid
    if (gridId === 'empty-skid') {
      this.ncmrGrid?.clearSelection();
    } else {
      this.emptySkidGrid?.clearSelection();
    }

    // Store selected values
    this.selectedGrid = gridId;
    const isEditMode = this.RemoveFilledForm.get('value')?.value;

    let selectedDisplayCell: string | null = null;

    if (isEditMode && selectedFilledCells.length > 0) {
      // Multiple blue selection
      selectedDisplayCell = selectedFilledCells
        .map((id) => {
          const prefix = gridId === 'empty-skid' ? 'MIX' : 'G';
          const suffix =
            id < 10 ? id.toString().padStart(2, '0') : id.toString();
          return prefix + suffix;
        })
        .join(', ');
    } else if (!isEditMode && selectedUnfilledCell !== null) {
      // Single pink selection
      selectedDisplayCell =
        (gridId === 'empty-skid' ? 'MIX' : 'G') +
        selectedUnfilledCell.toString().padStart(2, '0');
    }
    console.log('Selected value:', selectedDisplayCell);

    this.dropskid = selectedDisplayCell;
    this.Dropform.get('location')?.setValue(selectedDisplayCell);
    this.Dropform.get('location')?.markAsTouched();
    this.Dropform.get('location')?.updateValueAndValidity();
  }

  clearFormData() {
    this.Pickform.reset();
    this.Dropform.reset();
    this.Homeform.reset();
  }

  onToggleChange() {
    this.selectedGrid = null;
    this.selectedCellId = null;
    this.Dropform.get('location')?.setValue(null);
    if (!this.RemoveFilledForm.get('value')?.value) {
      this.button = false;
      return 'Turn On to Edit Filled Locations';
    } else {
      this.button = true;
      return 'Now you can Edit filled location';
    }
  }

  clearSelectionInOtherGrid(gridType: string) {
    // Implement logic to clear selection in the other grid
    // You'll need ViewChild references to the grid components
  }

  ngOnDestroy() {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }

  startPolling() {
    this.dataSubscription = timer(0, 3000) // Start immediately, then every 3 seconds
      .pipe(
        switchMap(async () => {
          this.getlocationData();
          this.getFilledLocation();
        })
      )
      .subscribe({
        next: (response) => {
          // Handle successful response
          // console.log('Data fetched:', response);
        },
        error: (err) => {
          // Handle errors
          // console.error('Error fetching data:', err);
        },
      });
  }

  chunk(arr: any[], size: number): any[][] {
    return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
      arr.slice(i * size, i * size + size)
    );
  }

  onNumberClick(item: any) {
    if (item.status) return; // Don't allow selection of filled cells

    if (this.selectedItem?.value === item.value) {
      this.selectedItem = null; // Deselect if clicked again
    } else {
      this.selectedItem = item; // Select only one at a time
    }

    // Also update form value here if needed:
    this.Pickform.get('mixer')?.setValue(this.selectedItem?.value || null);
  }

  // InputData() {
  //   for (let i = 1; i <= 160; i++) {
  //     this.ArrLocation.push({
  //       name: 'S' + i.toString().padStart(2, '0'),
  //       value: i,
  //       status: null,
  //     });
  //   }
  // }

  //for custom character prefix
  //   InputData() {
  //   const prefixRanges = [
  //     { start: 1, end: 7, prefix: 'S' },
  //     { start: 10, end: 42, prefix: 'S' },
  //     { start: 44, end: 45, prefix: 'S' },
  //     { start: 47, end: 48, prefix: 'S' },
  //     { start: 50, end: 51, prefix: 'S' },
  //     { start: 53, end: 54, prefix: 'S' },
  //     { start: 56, end: 57, prefix: 'S' },
  //     { start: 59, end: 60, prefix: 'S' },
  //     { start: 62, end: 63, prefix: 'S' },
  //     { start: 65, end: 66, prefix: 'S' },
  //     { start: 68, end: 69, prefix: 'S' },
  //     { start: 71, end: 72, prefix: 'S' },
  //     { start: 85, end: 96, prefix: 'S' },
  //     { start: 31, end: 78, prefix: 'R' },
  //     { start: 127, end: 162, prefix: 'D' },
  //   ];

  //   this.ArrLocation = [];

  //   for (const range of prefixRanges) {
  //     for (let i = range.start; i <= range.end; i++) {
  //       this.ArrLocation.push({
  //         name: range.prefix + i.toString().padStart(2, '0'),
  //         value: i,
  //         status: null,
  //       });
  //     }
  //   }
  // }

  InputData() {
    const prefixRanges = [
      { start: 1, end: 42, prefix: 'S' },
      { start: 44, end: 45, prefix: 'S' },
      { start: 47, end: 48, prefix: 'S' },
      { start: 50, end: 51, prefix: 'S' },
      { start: 53, end: 54, prefix: 'S' },
      { start: 56, end: 57, prefix: 'S' },
      { start: 59, end: 60, prefix: 'S' },
      { start: 62, end: 63, prefix: 'S' },
      { start: 65, end: 66, prefix: 'S' },
      { start: 68, end: 69, prefix: 'S' },
      { start: 71, end: 72, prefix: 'S' },
      { start: 85, end: 96, prefix: 'S' },
      { start: 127, end: 162, prefix: 'D' },
      { start: 31, end: 78, prefix: 'R' },
    ];

    this.ArrLocation = [];
    let uniqueCounter = 1; // This will ensure uniqueness

    for (const range of prefixRanges) {
      for (let i = range.start; i <= range.end; i++) {
        this.ArrLocation.push({
          name: range.prefix + i.toString().padStart(2, '0'), // display name
          value: uniqueCounter, // unique ID for backend
          status: null,
        });
        uniqueCounter++;
      }
    }
  }

  handleYellowCellClick(cellId: string): void {
    console.log('Yellow cell clicked:', cellId);
    this.yellowCellId = cellId;
    this.dropdownOptions = true;
  }

  getlocationData() {
    this.ApiData.GetData('getlocation').subscribe((res: any) => {
      const rawLocations = res.locations || [];

      // For gridId: 'empty-skid' (CP prefix)
      this.emptySkidLocationData = {
        locations: rawLocations
          .filter(
            (loc: { location: number }) =>
              loc.location >= 161 && loc.location <= 162
          )
          .map((loc: { location: number }) => ({
            ...loc,
            location: loc.location - 160, // So CP01 → 1, CP02 → 2
          })),
      };

      // For gridId: 'ncmr' (S prefix)
      this.ncmrLocationData = {
        locations: rawLocations
          .filter(
            (loc: { location: number }) =>
              loc.location >= 163 && loc.location <= 168
          )
          .map((loc: { location: number }, index: number) => ({
            ...loc,
            location: loc.location - 138, // So S01 → 1, S06 → 6
          })),
      };
    });
  }

  // getFilledLocation() {
  //   this.FilledLocLoad = true; // set loading true while fetching
  //     this.ApiData.GetData('getlocation').subscribe((res: any) => {
  //       const filledLocations = res.locations || [];
  //       const filledLocGreen = (res.locations || []).filter((item: any) => item.filled === true);
  //       this.FilledLocations = filledLocations.map((item: any) => ({
  //         name: 'S' + item.location.toString().padStart(2, '0'),
  //         value: item.location,
  //         status: item.filled,
  //       }));

  //     // Update ArrLocation to sync status for UI rendering:
  //     this.ArrLocation = this.ArrLocation.map((item: { value: any }) => {
  //       const filled = this.FilledLocations.find((f) => f.value === item.value);
  //         if (filled) {
  //           return filled ? { ...item, status: filled.status } : { ...item };
  //         } else {
  //           return { ...item, status: null }; // 👈 Clear status if no match
  //         }
  //     });

  //     this.FilledLocLoad = false; // loading done
  //   });
  // }
  getFilledLocation() {
    this.FilledLocLoad = true; // set loading true while fetching

    this.ApiData.GetData('getlocation').subscribe((res: any) => {
      const filledLocations = res.locations || [];

      // // Map backend values (161-168) to frontend codes (CP01/CP02/S01-S06)
      this.FilledLocations = filledLocations.map((item: any) => {
        const mappedLocation = this.mapBackendToFrontend(item.location);
        this.getlocationData();
        return {
          name: mappedLocation.code, // "CP01", "S01", etc.
          value: mappedLocation.value, // Original backend value
          status: item.filled,
        };
      });

      // // Update ArrLocation to sync status for UI rendering
      // this.ArrLocation = this.ArrLocation.map((item: { value: any }) => {
      //   const filled = this.FilledLocations.find((f) => f.value === item.value);
      //   return filled ? { ...item, status: filled.status } : { ...item, status: null };
      // });
      // Directly map backend IDs (already unique) to FilledLocations
      this.FilledLocations = filledLocations.map((item: any) => ({
        name:
          this.ArrLocation.find(
            (a: { value: any }) => a.value === item.location
          )?.name || '',
        value: item.location, // same unique ID assigned in InputData
        status: item.filled,
      }));

      // Sync UI status for each location
      this.ArrLocation = this.ArrLocation.map((item: { value: any }) => {
        const filled = this.FilledLocations.find((f) => f.value === item.value);
        return filled
          ? { ...item, status: filled.status }
          : { ...item, status: null };
      });

      this.FilledLocLoad = false;
    });
  }

  openCombinedModal() {
    this.showPickDropModal = true;
    this.activeTab = 0;
    this.dropEnabled = false;
    this.callBack = false;
    this.mixer = 'Mixer Location';
    this.formReset();
  }

  openCallbackModal() {
    this.showPickDropModal = false;
    this.isShowLocalization = true;
    this.activeTab = 0;
    this.dropEnabled = false;
    this.callBack = true;
    this.mixer = 'Callpoint Location';
    this.formReset();
  }

  openEmptySkid() {
    this.skid = true;
    this.activeTab = 0;
  }

  resetPickSelection(): void {
    this.selectedItem = null;
    this.Pickform.get('mixer')?.reset(); // optional if you use form field too
  }

  onTabChange(index: number) {
    this.activeTab = index;
    console.log('switched');
    if (this.activeTab == 1) {
      this.getFilledLocation();
    }
  }

  return() {
    this.activeTab = 0;
  }

  closeOptions() {
    this.emptySkid = false;
    this.ncmrLoc = false;
    this.emptyLoc = false;
  }

  closeCombinedModal() {
    this.showPickDropModal = false;
    this.isShowLocalization = false;
    // this.emptySkid = false;
    this.tableReset();
    this.Dropform.reset();
    this.Pickform.reset();
    this.skid = false;
  }

  openEmptyLoc() {
    this.emptyLoc = true;
    this.emptySkid = true;
  }

  openNcmrLoc() {
    this.ncmrLoc = true;
    this.emptySkid = true;
  }

  closeSelection() {
    this.activeTab = 1;
    console.log('closed');
    this.dropdownOptions = false;
  }

  OnSelectFilledLocation(location: any) {
    return this.FilledLocations.some(
      (item: any) => item.value === location.value && item.status === true
    );
  }

  onSwitchChanges() {
    if (!this.RemoveFilledForm.get('value')?.value) {
      this.button = false;
      return 'Turn On to Edit Filled Locations';
    } else {
      this.button = true;
      return 'Now you can Edit filled location';
    }
  }

  passValidate() {
    const isChecked = this.RemoveFilledForm.get('value')?.value;

    if (isChecked) {
      // Toggle turned ON, show password modal
      this.RemoveFilledForm.get('value')?.setValue(false); // Temporarily uncheck
      this.selectedToggle = 'drop';
      this.validation = true;
      this.passwordForm.reset();
    } else {
      // Toggle turned OFF manually
      this.button = false;
    }
  }

  OnRemove(isremove: boolean) {
    // this.Dropform.reset();
    this.Dropform.get('action')?.setValue(1);
  }

  OpenPickModal() {
    this.showPickModal = true;
    this.Pickform.reset();
    this.Pickform.get('action')?.setValue(1);
  }

  ClosePickModal() {
    this.showPickModal = false;
    this.showDropModal = false;
    this.tableReset();
  }

  OpenDropModal() {
    console.log('drop called');
    if (this.Homeform.valid) {
      // this.getFilledLocation();
    }
    // console.log("clicked")
    // this.getFilledLocation();
    // this.showDropModal = true;
    // this.Dropform.reset();
    this.RemoveFilledForm.reset();
    this.Dropform.get('action')?.setValue(1);
    this.RemoveFilledForm.get('value')?.setValue(false);
  }

  resetPopup(): void {
    this.validation = false;
    this.passwordForm.reset();
    this.wrongPassword = false;
    this.selectedToggle = null;
  }

  updateLocationStatus() {
    // Create a new array and update status
    const updatedLocations = this.ArrLocation.map((item: any) => {
      const match = this.FilledLocations.find(
        (location: any) => location.value === item.value
      );
      return {
        ...item,
        status: match?.status ?? null, // Preserve status logic
      };
    });

    // Assign a NEW reference to trigger change detection
    this.ArrLocation = [...updatedLocations];
  }

  getLocationRows(): any[][] {
    const rows = [];
    const columnsPerRow = 20;
    this.ArrLocation = this.ArrLocation.map((item: any) => {
      this.FilledLocations.forEach((location: any) => {
        if (location.value === item.value) item.status = location.status;
        else if (location == null) {
          this.SelectedLocations = [];
          // console.log(location),
          // console.log(this.SelectedLocations,'skjdvb')
        }
      });
      return item;
    });

    for (let i = 0; i < this.ArrLocation.length; i += columnsPerRow) {
      rows.push(this.ArrLocation.slice(i, i + columnsPerRow));
    }

    return rows;
  }

  OnSelectLocation(location: any, event: Event) {
    const isFilled = this.OnSelectFilledLocation(location); // Always checks latest
    const isYellow = location.status === false; //  risky if color is not reliable
    const allowEdit = this.RemoveFilledForm.get('value')?.value;

    if (allowEdit) {
      //  EDIT MODE

      if (!isFilled) {
        const message = isYellow
          ? `${location.name} is a marked location. Only filled locations can be selected for removal.`
          : `${location.name} is empty. Only filled locations can be selected for removal.`;

        this.toastr.warning(message, 'Warning');
        return;
      }

      //  Green cell toggling
      const index = this.SelectedFilledLocations.findIndex(
        (l) => l.value === location.value
      );

      if (index > -1) {
        this.SelectedFilledLocations.splice(index, 1);
      } else {
        this.SelectedFilledLocations.push(location);
      }

      const selectedValues = this.SelectedFilledLocations.map(
        (loc) => loc.value
      );
      this.Dropform.get('location')?.setValue(selectedValues);
      this.Dropform.get('location')?.setErrors(
        selectedValues.length ? null : { empty: true }
      );
    } else {
      //  DROP MODE
      if (isYellow) {
        // this.opPanel.toggle(event); //for overlay pannel
        this.dropdownOptions = true;
        console.log('clicked');
        this.locations = location;
        console.log(location);
      } else if (isFilled || isYellow) {
        const reason = isFilled ? 'already filled' : 'already marked (yellow)';
        this.toastr.warning(
          `${location.name} is ${reason}. Please choose an empty location.`,
          'Warning'
        );
        this.Dropform.get('location')?.setValue(null);
        this.Dropform.get('location')?.setErrors({ invalid: true });
        this.SelectedLocations = null;
        return;
      }

      //  Empty cell
      this.SelectedLocations = location;
      this.Dropform.get('location')?.setValue(location.value);
      this.Dropform.get('location')?.setErrors(null);
    }
  }

  get hasSelectedFilledLocations(): boolean {
    return this.SelectedFilledLocations?.length > 0;
  }

  clearSelected() {
    this.selectedLocation = null;
  }

  canOpenDropdown(location: any): boolean {
    // Allow dropdown for unfilled and yellow cells
    return (
      !this.OnSelectFilledLocation(location) && location.color === 'yellow'
    );
  }

  openPanel(event: MouseEvent) {
    const td = event.target as HTMLElement;
    const rect = td.getBoundingClientRect();
    this.opPanel.toggle(event);
    setTimeout(() => {
      const panelEl = document.querySelector('.p-overlaypanel') as HTMLElement;
      panelEl.style.position = 'absolute';
      panelEl.style.top = `${rect.bottom + window.scrollY}px`;
      panelEl.style.left = `${rect.left + window.scrollX}px`;
    });
  }

  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown') && !target.closest('td')) {
      this.showDropdownFor = null;
    }
  }

  onPause(pause: boolean, loc?: any) {
    // console.log('Paused location:', this.locations.value);
    // const value = this.locations.value;
    this.Pauseform.get('enable')?.setValue('true');
    let payload = {
      enable: pause ? 'true' : 'false', // Send 'true' for pause, 'false' for resume
    };
    console.log(payload, 'payload');
    // Call API or update state
    this.showDropdownFor = null;
    this.ApiData.PostData(`apollo/pause-resume-robo/`, payload).subscribe(
      (res) => {
        const { data } = res as any;

        if (data['retcode'] == 200) {
          this.router.navigate(['/']);
          this.toastr.error('Token Expired', 'Warning');
          localStorage.clear();
          return;
        }
        const action = pause ? 'Paused' : 'Resumed';
        this.toastr.success(`Task ${action} Successfully`, 'Success');
        this.formReset();
        this.tableReset();
        this.getFilledLocation();
        this.ClosePickModal();
        this.activeTab = 0;
      },
      (error) => {
        this.toastr.error('Something went worng', 'Error');
      }
    );
  }

  onReusme(loc?: any) {
    console.log('Resumed location:', this.locations);
    const value = this.locations.value;
    const payload = 'enable';
    // Call API or update state
    this.showDropdownFor = null;
    this.ApiData.PostData(`apollo/resume-robo/` + value, payload).subscribe(
      (res) => {
        const { data } = res as any;

        if (data['retcode'] == 200) {
          this.router.navigate(['/']);
          this.toastr.error('Token Expired', 'Warning');
          localStorage.clear();
          return;
        }
        this.toastr.success('Data Saved', 'Success');
        this.formReset();
        this.tableReset();
        this.getFilledLocation();
        this.ClosePickModal();
        this.activeTab = 0;
      },
      (error) => {
        this.toastr.error('Something went worng', 'Error');
      }
    );
  }

  onCancel() {
    console.log('Stopped location:', this.yellowCellId);
    // let value = this.yellowCellId;
    // Call API or update state
    this.showDropdownFor = null;
    if (this.yellowCellId != null) {
      const locationNumber = this.extractNumber(this.yellowCellId);
      console.log(locationNumber);
      this.ApiData.DeleteData(
        `apollo/cancel-mission/` + locationNumber
      ).subscribe(
        (res) => {
          const { data } = res as any;

          if (data['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }
          this.toastr.success('Data Saved', 'Success');
          this.formReset();
          this.tableReset();
          this.getFilledLocation();
          this.ClosePickModal();
          this.yellowCellId = null;
          this.activeTab = 0;
        },
        (error) => {
          this.toastr.error('Something went worng', 'Error');
        }
      );
    } else if (this.yellowCellId == null) {
      let value = this.locations.value;
      this.ApiData.DeleteData(`apollo/cancel-mission/` + value).subscribe(
        (res) => {
          const { data } = res as any;

          if (data['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }
          this.toastr.success('Data Saved', 'Success');
          this.formReset();
          this.tableReset();
          this.getFilledLocation();
          this.ClosePickModal();
          this.activeTab = 0;
        },
        (error) => {
          this.toastr.error('Something went worng', 'Error');
        }
      );
    }
  }

  IsYellowLocation(location: any): boolean {
    return this.ArrLocation?.some((item: any) => item.value === location.value);
  }

  getLocationStatus(location: any): 'filled' | 'yellow' | 'empty' {
    if (this.OnSelectFilledLocation(location)) return 'filled';
    if (location.color === 'yellow') return 'yellow';
    return 'empty';
  }

  isSelected(location: any): boolean {
    return this.SelectedLocations?.value === location.value;
  }

  isPickSelected(item: any): boolean {
    return this.selectedItem?.value === item.value;
  }

  isFilledSelected(location: any): boolean {
    return this.SelectedFilledLocations.some((l) => l.value === location.value);
  }

  formReset() {
    this.Pickform.reset();
    this.Dropform.reset();
    this.Homeform.reset();
  }

  tableReset() {
    this.SelectedLocations = null;
    this.SelectedFilledLocations = [];
  }

  OnSendPickData() {
    this.activeTab = 1;
    console.log(this.Pickform.get('mixer'));
    this.getFilledLocation();
    this.RemoveFilledForm.get('value')?.setValue(false);
    this.nextbtn = false;
    this.dropEnabled = false;
  }

  Onsend() {
    this.activeTab = 2;
    this.dropEnabled = true;
  }

  getMixerNodeId(value: any): number {
    if (value === 'Parking / Maintainence') {
      return 12;
    }
    return Number(value);
  }

  OnSendDropData() {
    this.validation = false;
    if (this.Dropform.valid && this.Pickform.valid && !this.callBack) {
      console.log(this.callBack);
      let selectedMixer = this.Homeform.get('home')?.value;
      // Replace "CallPoint" with 11 before adding to payload
      if (selectedMixer === 'CallPoint') {
        selectedMixer = 11;
      }
      let payload = {
        dropToRack: this.Dropform.get('location')?.value,
        enable: this.RemoveFilledForm.get('value')?.value,
        pickMixer: this.getMixerNodeId(this.Pickform.get('mixer')?.value),
        homeLocation: selectedMixer,
        // action: this.Pickform.get('action')?.value,
      };
      this.ApiData.PostData('apollo/create-operation', payload).subscribe(
        (res) => {
          const { isTaskInPending, data, success, message } = res as any;

          if (data && data[0]['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }

          if (payload.enable) {
            this.FilledLocations = this.FilledLocations.map((item: any) => {
              if (item.value == payload.dropToRack) item.status = null;
              return item;
            });
            this.updateLocationStatus();
            this.cdr.detectChanges();
            this.RemoveFilledForm.reset();
          }
          if (isTaskInPending) {
            this.toastr.warning("There's already a pending task!", 'Warning');
            this.tableReset();
            this.showPickDropModal = false;
            this.activeTab = 1;
            this.getFilledLocation();
            this.formReset();
            this.dropEnabled = false;
            this.nextbtn = true;
            return;
          }
          if (!success) {
            this.toastr.warning(message, 'Warning');
            return;
          }
          this.toastr.success('Data Saved', 'Success');
          this.formReset();
          this.tableReset();
          this.getFilledLocation();
          this.ClosePickModal();
          this.activeTab = 0;
          // this.onStart = true;
          // sessionStorage.setItem('onStartState', JSON.stringify(true)); // Save state
          // this.Startform.get('start')?.setValue(1);
        },
        (error) => {
          // console.log(error.error)
          this.toastr.error(error.error.message, 'Error');
        }
      );
    } //else if(this.callBack == true && this.Pickform.valid){
    //     let payload = {
    //       pick_location: this.Pickform.get('mixer')?.value,
    //       home_location: this.Homeform.get('home')?.value
    //   };
    //   this.ApiData.PostData("callback", payload).subscribe((res) => {

    //   })
    //   this.toastr.success("Callback sended Successfully",'Callback')
    //   this.formReset();
    //   this.closeCombinedModal();
    // }
    else {
      this.toastr.warning('Select Pick data first', 'Warning');
      this.nextbtn = true;
    }
  }

  OnSendHomeData() {
    this.validation = false;
    let id = this.getMixerNodeId(this.Homeform.get('home')?.value);
    let payload = {
      mixerId: this.getMixerNodeId(this.Homeform.get('home')?.value),
    };
    if (id === 9 || id === 10) {
      this.ApiData.PostData('apollo/go-to-mixer', payload).subscribe(
        (res) => {
          const { data } = res as any;

          if (data['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }
          this.toastr.success('Home Data sended Successfully', 'Success');
          this.isShowLocalization = false;
          this.formReset();
          this.tableReset();
          this.getFilledLocation();
          this.ClosePickModal();
          this.activeTab = 0;
        },
        (error) => {
          this.toastr.error('Something went worng', 'Error');
        }
      );
    } else {
      this.ApiData.parkingData('apollo/park-robo', payload).subscribe(
        (res) => {
          const { data } = res as any;

          if (data['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }
          this.toastr.success('Parking Data sended Successfully', 'Success');
          this.isShowLocalization = false;
          this.formReset();
          this.tableReset();
          this.getFilledLocation();
          this.ClosePickModal();
          this.activeTab = 0;
        },
        (error) => {
          this.toastr.error('Something went worng', 'Error');
        }
      );
    }
  }

  OnSendLocalizeData() {
    this.validation = false;
    let payload = {
      nodeId: this.getMixerNodeId(this.Pickform.get('mixer')?.value),
    };
    this.ApiData.PostData('apollo/localize-robo', payload).subscribe(
      (res) => {
        const { data } = res as any;

        if (data['retcode'] == 200) {
          this.router.navigate(['/']);
          this.toastr.error('Token Expired', 'Warning');
          localStorage.clear();
          return;
        }
        this.toastr.success('Localize Data sended Successfully', 'Success');
        this.isShowLocalization = false;
        this.formReset();
        this.tableReset();
        this.getFilledLocation();
        this.ClosePickModal();
        this.activeTab = 0;
      },
      (error) => {
        this.toastr.error('Something went worng', 'Error');
      }
    );
  }

  onExtract() {
    this.ApiData.GetData('apollo/extract-robo').subscribe((res) => {
      const { isTaskInPending, data } = res as any;

      if (data['retcode'] == 200) {
        this.router.navigate(['/']);
        this.toastr.error('Token Expired', 'Warning');
        localStorage.clear();
        return;
      } else {
        this.toastr.success('Extracted Successfully', 'Success');
      }
    });
  }

  OnSendFilledDropData() {
    this.validation = false;
    this.Dropform.get('action')?.setValue(1);
    if (this.Dropform.valid) {
      let payload = {
        location: this.Dropform.get('location')?.value,
        enable: this.RemoveFilledForm.get('value')?.value,
      };

      this.ApiData.PostData('apollo/reset-location', payload).subscribe(
        (res) => {
          const { data } = res as any;

          if (data['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }
          if (payload.enable) {
            // ✅ Reset status for submitted locations
            this.FilledLocations = this.FilledLocations.map((item: any) => {
              if (Array.isArray(payload.location)) {
                if (payload.location.includes(item.value)) item.status = null;
              } else {
                if (item.value === payload.location) item.status = null;
              }
              return item;
            });

            // ✅ Clear selected locations (optional UX improvement)
            this.SelectedFilledLocations = [];
          }
          this.activeTab = 1;
          this.toastr.success(
            'Filled location Removed Successfully',
            'Success'
          );
          // this.getFilledLocation();
          this.RemoveFilledForm.reset();
          this.Dropform.reset();
          this.button = false;
          this.Dropform.get('action')?.setValue(1);
        },
        (error) => {
          this.toastr.error('Something went wrong', 'Error');
        }
      );
    }
  }

  OnSendFilledSkidData() {
    if (this.dropskid != null) {
      const locationNumber = this.extractNumber(this.dropskid); //send value as array
      this.Dropform.get('action')?.setValue(1);
      const payload = {
        location: Array.isArray(locationNumber)
          ? locationNumber
          : [locationNumber],
        enable: this.RemoveFilledForm.get('value')?.value,
      };
      this.ApiData.PostData('apollo/reset-location', payload).subscribe(
        (res) => {
          const { data } = res as any;

          if (data['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }
          if (payload.enable) {
            // ✅ Reset status for submitted locations
            this.FilledLocations = this.FilledLocations.map((item: any) => {
              if (Array.isArray(payload.location)) {
                if (payload.location.includes(item.value)) item.status = null;
              } else {
                if (item.value === payload.location) item.status = null;
              }
              return item;
            });

            // ✅ Clear selected locations (optional UX improvement)
            this.SelectedFilledLocations = [];
          }
          this.activeTab = 1;
          this.toastr.success(
            'Filled location Removed Successfully',
            'Success'
          );
          // this.getFilledLocation();
          this.RemoveFilledForm.reset();
          this.Dropform.reset();
          this.Dropform.get('action')?.setValue(1);
        },
        (error) => {
          this.toastr.error('Something went wrong', 'Error');
        }
      );
    }
  }

  OnSendSkidData() {
    if (this.Pickform.valid && this.dropskid != null && this.Homeform.valid) {
      const locationNumber = this.extractNumber(this.dropskid);
      const payload = {
        dropToRack: locationNumber,
        pickMixer: this.getMixerNodeId(this.Pickform.get('mixer')?.value),
        homeLocation: this.Homeform.get('home')?.value,
        enable: this.RemoveFilledForm.get('value')?.value,
      };
      this.ApiData.PostData('apollo/create-operation', payload).subscribe(
        (res) => {
          const { isTaskInPending, data } = res as any;

          if (data[0]['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }

          if (payload.enable) {
            this.FilledLocations = this.FilledLocations.map((item: any) => {
              if (item.value == payload.dropToRack) item.status = null;
              return item;
            });
            this.updateLocationStatus();
            this.cdr.detectChanges();
            this.RemoveFilledForm.reset();
          }
          if (isTaskInPending) {
            this.toastr.warning("There's already a pending task!", 'Warning');
            this.tableReset();
            this.showPickDropModal = false;
            this.activeTab = 1;
            this.getFilledLocation();
            this.formReset();
            this.dropEnabled = false;
            this.nextbtn = true;
            return;
          }
          this.toastr.success('Data Saved', 'Success');
          this.formReset();
          this.tableReset();
          this.getFilledLocation();
          this.ClosePickModal();
          this.activeTab = 0;
          // this.onStart = true;
          // sessionStorage.setItem('onStartState', JSON.stringify(true)); // Save state
          // this.Startform.get('start')?.setValue(1);
        },
        (error) => {
          // console.log(error.error)
          this.toastr.error(error.error.message, 'Error');
        }
      );
      //   console.log('Payload:', payload);
      //   this.toastr.success('Data sended Successfully', 'Success');
      //   this.dropskid = null;
      //   this.clearFormData();
      //   this.closeSelection();

      //   // Continue your logic to send payload...
      // } else if(this.Pickform.invalid) {
      //   this.toastr.warning('Select Pick Location First', 'Warning');
      // } else if(this.dropskid == null){
      //   this.toastr.warning('Select Drop Location', 'Warning');
    }
  }

  OnSendEmptySkidData() {
    if (this.Pickform.valid && this.dropskid != null && this.Homeform.valid) {
      const locationNumber = this.extractNumber(this.dropskid);
      const payload = {
        dropToMixer: locationNumber,
        callPointLoc: this.Pickform.get('mixer')?.value,
        homeLocation: this.Homeform.get('home')?.value,
        enable: this.RemoveFilledForm.get('value')?.value,
      };
      console.log(payload);
      this.ApiData.PostData('apollo/call-point', payload).subscribe(
        (res) => {
          const { isTaskInPending, data } = res as any;

          if (data['retcode'] == 200) {
            this.router.navigate(['/']);
            this.toastr.error('Token Expired', 'Warning');
            localStorage.clear();
            return;
          }

          if (payload.enable) {
            this.FilledLocations = this.FilledLocations.map((item: any) => {
              if (item.value == payload.dropToMixer) item.status = null;
              return item;
            });
            this.updateLocationStatus();
            this.cdr.detectChanges();
            this.RemoveFilledForm.reset();
          }
          if (isTaskInPending) {
            this.toastr.warning("There's already a pending task!", 'Warning');
            this.tableReset();
            this.showPickDropModal = false;
            this.activeTab = 1;
            this.getFilledLocation();
            this.formReset();
            this.dropEnabled = false;
            this.nextbtn = true;
            return;
          }
          this.toastr.success('Data Saved', 'Success');
          this.formReset();
          this.tableReset();
          this.getFilledLocation();
          this.ClosePickModal();
          this.activeTab = 0;
          // this.onStart = true;
          // sessionStorage.setItem('onStartState', JSON.stringify(true)); // Save state
          // this.Startform.get('start')?.setValue(1);
        },
        (error) => {
          // console.log(error.error)
          this.toastr.error(error.error.message, 'Error');
        }
      );
      //   console.log('Payload:', payload);
      //   this.toastr.success('Data sended Successfully', 'Success');
      //   this.dropskid = null;
      //   this.clearFormData();
      //   this.closeSelection();

      //   // Continue your logic to send payload...
      // } else if(this.Pickform.invalid) {
      //   this.toastr.warning('Select Pick Location First', 'Warning');
      // } else if(this.dropskid == null){
      //   this.toastr.warning('Select Drop Location', 'Warning');
    }
  }

  private extractNumber(location: String): number {
    if (!location) return 0;

    // Handle CP prefix (CP01 → 161, CP02 → 162)
    if (location.startsWith('MIX')) {
      const cpNum = parseInt(location.substring(4), 10);
      if (!isNaN(cpNum)) return 160 + cpNum;
    }

    // Handle S prefix (S01-S06 → 163-168)
    if (location.startsWith('G')) {
      const sNum = parseInt(location.substring(1), 10);
      if (!isNaN(sNum) && sNum >= 25 && sNum <= 30) {
        return 138 + sNum; // because 28 → 163, 33 → 168
      }
    }

    // Default numeric conversion
    const numStr = location.replace(/^[A-Za-z]+/, '');
    return parseInt(numStr, 10) || 0;
  }

  getDisplayLocation(locationNumber: number): string {
    if (locationNumber >= 161 && locationNumber <= 162) {
      return 'MIX' + String(locationNumber - 160).padStart(2, '0');
    } else if (locationNumber >= 163 && locationNumber <= 168) {
      return 'G' + String(locationNumber - 162).padStart(2, '0');
    }
    return 'LOC' + locationNumber; // fallback
  }

  // Helper method to map backend values to frontend codes
  private mapBackendToFrontend(backendValue: number): {
    code: string;
    value: number;
  } {
    const mappings: { [key: number]: string } = {
      161: 'MIX01',
      162: 'MIX02',
      163: 'G25',
      164: 'G26',
      165: 'G27',
      166: 'G28',
      167: 'G29',
      168: 'G30',
    };

    // Return mapped code if exists, otherwise use numeric value
    return {
      code:
        mappings[backendValue] ||
        'S' + backendValue.toString().padStart(2, '0'),
      value: backendValue,
    };
  }

  confirmSend(): void {
    this.modal.confirm({
      nzTitle: 'Confirm SEND',
      nzContent: 'Are you sure you want to send this data?',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => this.OnSendDropData(),
      nzStyle: {
        top: '20rem',
        maxWidth: '40vw',
      },
    });
  }

  confirmSendSkid(): void {
    this.modal.confirm({
      nzTitle: 'Confirm SEND',
      nzContent: 'Are you sure you want to send this data?',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => this.OnSendSkidData(),
      nzStyle: {
        top: '20rem',
        maxWidth: '40vw',
      },
    });
  }

  confirmSendEmptySkid(): void {
    this.modal.confirm({
      nzTitle: 'Confirm SEND',
      nzContent: 'Are you sure you want to send this data?',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => this.OnSendEmptySkidData(),
      nzStyle: {
        top: '20rem',
        maxWidth: '40vw',
      },
    });
  }

  confirmLocalizeSend(): void {
    this.modal.confirm({
      nzTitle: 'Confirm Localize',
      nzContent: 'Are you sure you want to send this data?',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => this.OnSendLocalizeData(),
      nzStyle: {
        top: '20rem',
        maxWidth: '40vw',
      },
    });
  }

  confirmHomeSend(): void {
    this.modal.confirm({
      nzTitle: 'Confirm SEND',
      nzContent: 'Are you sure you want to send this data?',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => this.OnSendHomeData(),
      nzStyle: {
        top: '20rem',
        maxWidth: '40vw',
      },
    });
  }

  confirmRemove(): void {
    console.log('clicked');
    this.modal.confirm({
      nzTitle: 'Confirm REMOVE',
      nzContent: 'Are you sure you want to remove this data?',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => this.OnSendFilledDropData(),
      nzStyle: {
        top: '20rem',
        maxWidth: '40vw',
      },
    });
  }

  confirmSkidRemove() {
    this.modal.confirm({
      nzTitle: 'Confirm REMOVE',
      nzContent: 'Are you sure you want to remove this data?',
      nzOkText: 'Yes',
      nzCancelText: 'No',
      nzOnOk: () => this.OnSendFilledSkidData(),
      nzStyle: {
        top: '20rem',
        maxWidth: '40vw',
      },
    });
  }

  //   confirmDelete(): void {
  //   this.modal.confirm({
  //     nzTitle: 'Confirm Logout',
  //     nzContent: 'Are you sure you want Logout?',
  //     nzOkText: 'Yes',
  //     nzCancelText: 'No',
  //     nzOnOk: () => this.logout(),
  //     nzStyle: {
  //       top: '20rem',
  //       maxWidth: '40vw',
  //     },
  //   });
  // }

  isStart() {
    this.Startform.get('start')?.setValue(1);
    if (this.Startform.valid) {
      let payload = {
        start: this.Startform.get('start')?.value,
      };

      this.ApiData.PostData('start-process', payload).subscribe(
        (res) => {
          const value = res;
          this.toastr.success('Process Started', 'Success');
          this.onStart = false;
          sessionStorage.setItem('onStartState', JSON.stringify(false)); // Save state
          this.activeTab = 0;
        },
        (error) => {
          this.toastr.error('Something went wrong', 'Error');
        }
      );
    }
  }

  //  Option 1: Static validation
  validateStaticPassword() {
    const password = this.passwordForm.get('password')?.value;
    if (password === 'apollo') {
      console.log('Password correct: Static validation passed');
      // proceed with edit logic
    } else {
      console.error('Invalid static password');
    }
  }

  //  Option 2: Backend validation
  validatePasswordWithBackend() {
    const payload = {
      password: this.passwordForm.get('password')?.value,
    };

    this.ApiData.PostData('/api/validate-password', payload).subscribe({
      next: (response: any) => {
        if (response?.isValid) {
          console.log('Backend password valid');
          // proceed with logic
        } else {
          console.error('Backend says password invalid');
        }
      },
      error: (err) => {
        console.error('Error validating with backend', err);
      },
    });
  }

  // Called when user clicks Submit
  submitPassword() {
    const password = this.passwordForm.get('password')?.value;

    if (!password) return;

    if (password !== 'apollo') {
      this.wrongPassword = true;
      return;
    }

    //  Password is correct
    this.wrongPassword = false;
    this.validation = false;

    // Turn ON the toggle manually
    if (this.selectedToggle === 'drop') {
      this.RemoveFilledForm.get('value')?.setValue(true);
      this.button = true;
    }

    this.passwordForm.reset();
    this.selectedToggle = null;
  }

  // Optional: Backend password validation (for future)
  // validatePasswordWithBackend(password: string) {
  //   this.http.post('/api/validate-password', { password }).subscribe({
  //     next: (response: any) => {
  //       if (response?.isValid) {
  //         this.wrongPassword = false;
  //         this.validation = false;
  //         console.log('Backend validated password!');
  //       } else {
  //         this.wrongPassword = true;
  //       }
  //     },
  //     error: () => {
  //       this.wrongPassword = true;
  //     }
  //   });
  // }

  // logout() {
  //   this.ApiData.GetData('logout').subscribe((res: any) => {
  //     console.log('logout submitted');
  //   });
  //   localStorage.clear();
  //   this.router.navigate(['/login']);
  // }
}
