import { Component, OnInit } from '@angular/core';
import { ExportService } from '../export.service';
import { HttpService, LogData } from '../http.service';

@Component({
  selector: 'app-logs',
  templateUrl: './logs.component.html',
  styleUrl: './logs.component.css',
})
export class LogsComponent implements OnInit {
  // data = [
  //   { SINo: 1, fromLoc: 'Loc 1', toLoc: 'Loc 2', homeLoc: 'Loc 3', cycleTime: '10:00' },
  //   { SINo: 2, fromLoc: 'Loc 2', toLoc: 'Loc 3', homeLoc: 'Loc 1', cycleTime: '20:00' },
  //   { SINo: 3, fromLoc: 'Loc 3', toLoc: 'Loc 1', homeLoc: 'Loc 2', cycleTime: '30:00' },
  //   // add more data here...
  // ];

  data: LogData[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private exportService: ExportService,
    private logsService: HttpService
  ) {}

  ngOnInit(): void {
    this.loadTableData();
  }

  loadTableData(): void {
    this.loading = true;
    this.error = null;

    this.logsService.getLogsData().subscribe({
      next: (response) => {
        let { logs }: any = response;
        this.data = logs;

        this.loading = false;
      },
      error: (error) => {
        this.error = 'Failed to load data. Please try again.';
        this.loading = false;
        console.error('Error loading table data:', error);

        // Fallback to mock data if server is unavailable (optional)
        // this.data = this.getMockData();
      },
    });
  }

  retry(): void {
    this.loadTableData();
  }

  exportTable(): void {
    this.exportService.exportTable(this.data, 'table_data', 'xls');
  }
}
