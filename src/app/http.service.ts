import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../environment/environment";

export interface LogData {
  SINo: number;
  fromLoc: string;
  toLoc: string;
  homeLoc: string;
  cycleTime: string;
}

@Injectable({
  providedIn: "root",
})
export class HttpService {
  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://192.66.1.180:3000/';

  constructor(private http: HttpClient) {}

  GetData(endpoint: string) {
    return this.http.get(this.apiUrl + endpoint, { withCredentials: true });
  }

  PostData(endpoint: string, Data: any) {
    return this.http.post(this.apiUrl + endpoint, Data, {
      withCredentials: true,
    });
  }

  DeleteData(endpoint: string) {
    return this.http.delete(this.apiUrl + endpoint);
  }

  authenticateUser(endpoint: string, data: any) {
    return this.http.post(this.apiUrl + endpoint, data, {
      withCredentials: true,
    });
  }

  // Add this method for fetching logs
  getLogsData(): Observable<LogData[]> {
    return this.http.get<LogData[]>(`${this.apiUrl}apollo/logs`, {
      withCredentials: true,
    });
  }

  parkingData(endpoint: string, Data: any){
    return this.http.post(this.apiUrl + endpoint, Data, {
      withCredentials: true,
    });
  }

  startLiveStream(endpoint: string): EventSource {
    const url = this.apiUrl + endpoint;

    const eventSource = new EventSource(url, { withCredentials: true });

    return eventSource;
  }
}
