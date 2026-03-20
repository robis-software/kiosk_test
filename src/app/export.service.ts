import { Injectable } from '@angular/core';
import { Workbook } from 'exceljs';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  exportTable(data: any[], filename: string, type: string): void {
    console.log(data);

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Table Data');

    worksheet.addRow([ 'SI.No', 'From Loc', 'To Loc', 'Home Loc', 'Cycle Time', 'Created At', ]);

    data.forEach((row) => { worksheet.addRow([ row.SINo, row.srcMixer, row.location, row.returnMixer, row.t1 + row.t2, row.createdAt, ]); });

    workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename + '.' + type;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
