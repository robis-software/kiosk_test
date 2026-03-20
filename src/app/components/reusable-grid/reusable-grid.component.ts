import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

interface Location {
  location: number;
  filled: boolean;
}

@Component({
  selector: 'app-reusable-grid',
  templateUrl: './reusable-grid.component.html',
  styleUrls: ['./reusable-grid.component.css']
})
export class ReusableGridComponent implements OnChanges {

  @Input() totalCells = 160;
  @Input() prefix = 'S';
  @Input() columns = 20;
  @Input() cellWidth = '60px';
  @Input() cellHeight = '60px';
  @Input() externalResponse: any;
  @Input() isEditMode = false;
  @Input() gridId: string = '';
  @Input() customCells: number[] | null = null; // ✅ new input
  @Input() locationMap: { [backendLocation: number]: number } = {};


  @Output() selectionChanged = new EventEmitter<{
    cellId: number | null;
    gridId: string;
    selectedFilledCells: number[];
    selectedUnfilledCell: number | null;
  }>();
  @Output() selectedCell = new EventEmitter<number | null>();
  @Output() inProgressCellClicked = new EventEmitter<string>();

  cellList: string[] = [];
  backendStatus: { [key: number]: boolean } = {};
  coloredCells: { [key: number]: string } = {};
  selectedCellIndex: number | null = null;
  selectedFilledCells: Set<number> = new Set();

  // @Input() customCells: number[] | null = null;  // add this input

  private generateCellList(): void {
    if (this.customCells && this.customCells.length > 0) {
      // Use custom numbers directly (e.g., [28,29,30,31,32,33])
      this.cellList = this.customCells.map(num => `${this.prefix}${num.toString().padStart(2, '0')}`);
    } else {
      // Default sequential numbering
      this.cellList = Array.from({ length: this.totalCells }, (_, i) => {
        const number = String(i + 1).padStart(2, '0');
        return `${this.prefix}${number}`;
      });
    }
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['totalCells'] || changes['prefix'] || changes['customCells']) {
      this.generateCellList();
    }
    if (changes['externalResponse'] || changes['isEditMode']) {
      this.applyBackendResponse();
    }
    if (changes['isEditMode'] && !this.isEditMode) {
      this.selectedFilledCells.clear();
    }
  }

  // private generateCellList(): void {
  //   if (this.customCells?.length) {
  //     this.cellList = this.customCells.map(num => `${this.prefix}${String(num)}`);
  //     this.totalCells = this.customCells.length;
  //   } else {
  //     this.cellList = Array.from({ length: this.totalCells }, (_, i) => {
  //       const number = String(i + 1).padStart(2, '0');
  //       return `${this.prefix}${number}`;
  //     });
  //   }
  // }


private applyBackendResponse(): void {
  this.backendStatus = {};

  if (!this.externalResponse || !this.externalResponse.locations) return;

  for (const loc of this.externalResponse.locations) {
    const cellNumber = loc.location;

    if (this.customCells && this.customCells.length > 0) {
      // Only accept values in customCells (e.g. 28–33)
      if (this.customCells.includes(cellNumber)) {
        this.backendStatus[cellNumber] = loc.filled;
      }
    } else {
      // Sequential default check
      if (cellNumber >= 1 && cellNumber <= this.totalCells) {
        this.backendStatus[cellNumber] = loc.filled;
      }
    }
  }

  this.updateCellColors();
}




updateCellColors(): void {
  this.coloredCells = {};

  for (const loc in this.backendStatus) {
    const locationNum = Number(loc);
    const isFilled = this.backendStatus[locationNum];
    this.coloredCells[locationNum] = isFilled ? 'green' : 'yellow';
  }

  if (!this.isEditMode && this.selectedCellIndex !== null) {
    this.coloredCells[this.selectedCellIndex] = 'pink';
  }
}


getCellColor(index: number): string {
  const cellNumber = this.customCells && this.customCells.length > 0
    ? this.customCells[index]
    : index + 1;

  const baseColor = this.coloredCells[cellNumber];

  if (this.isEditMode) {
    const isGreen = baseColor === 'green';

    if (isGreen) {
      return this.selectedFilledCells.has(cellNumber) ? 'blue' : 'green';
    }

    return 'disabled-opacity';
  }

  if (this.selectedCellIndex === cellNumber && !baseColor) {
    return 'pink';
  }

  return baseColor || '';
}



// onCellClick(index: number): void {
//   const cellNumber = index + 1;
//   const isFilled = this.backendStatus[cellNumber];
//   const hasBackendColor = cellNumber in this.backendStatus;

//   if (this.isEditMode) {
//     if (!isFilled) return; // Only green cells are clickable in edit mode

//     if (this.selectedFilledCells.has(cellNumber)) {
//       this.selectedFilledCells.delete(cellNumber);
//     } else {
//       this.selectedFilledCells.add(cellNumber);
//     }

//     this.selectionChanged.emit({
//       cellId: null,
//       gridId: this.gridId,
//       selectedFilledCells: Array.from(this.selectedFilledCells),
//       selectedUnfilledCell: null
//     });

//   } else {
//     if (hasBackendColor) {
//       if (!isFilled) {
//         // Yellow cell clicked
//         const fullCellId = `${this.prefix}${cellNumber}`;
//         this.inProgressCellClicked.emit(fullCellId);
//       }
//       return;
//     }

//     this.selectedCellIndex = this.selectedCellIndex === cellNumber ? null : cellNumber;

//     this.selectionChanged.emit({
//       cellId: this.selectedCellIndex,
//       gridId: this.gridId,
//       selectedFilledCells: [],
//       selectedUnfilledCell: this.selectedCellIndex
//     });
//   }

//   this.updateCellColors();
// }

onCellClick(index: number): void {
  const cellNumber = this.customCells && this.customCells.length > 0
    ? this.customCells[index]   // e.g., 28–33
    : index + 1;                // fallback 1–N

  const isFilled = this.backendStatus[cellNumber];
  const hasBackendColor = cellNumber in this.backendStatus;

  if (this.isEditMode) {
    if (!isFilled) return;

    if (this.selectedFilledCells.has(cellNumber)) {
      this.selectedFilledCells.delete(cellNumber);
    } else {
      this.selectedFilledCells.add(cellNumber);
    }

    this.selectionChanged.emit({
      cellId: null,
      gridId: this.gridId,
      selectedFilledCells: Array.from(this.selectedFilledCells),
      selectedUnfilledCell: null
    });
  } else {
    if (hasBackendColor) {
      if (!isFilled) {
        const fullCellId = `${this.prefix}${cellNumber.toString().padStart(2, '0')}`;
        this.inProgressCellClicked.emit(fullCellId);
      }
      return;
    }

    this.selectedCellIndex = this.selectedCellIndex === cellNumber ? null : cellNumber;

    this.selectionChanged.emit({
      cellId: this.selectedCellIndex,
      gridId: this.gridId,
      selectedFilledCells: [],
      selectedUnfilledCell: this.selectedCellIndex
    });
  }

  this.updateCellColors();
}



  clearSelection(): void {
    this.selectedCellIndex = null;
    this.selectedFilledCells.clear();
    this.updateCellColors();
  }


}
