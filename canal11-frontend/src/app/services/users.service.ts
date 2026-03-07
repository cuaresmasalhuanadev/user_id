import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UsersService {
    private apiUrl = `${environment.apiUrl}/users`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    toggleActive(id: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${id}/toggle`, {});
    }

    assignPackage(userId: string, packageId: string, operationCode: string): Observable<any> {
        return this.http.patch(`${this.apiUrl}/${userId}/package`, { packageId, operationCode });
    }

    getHistory(userId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/${userId}/history`);
    }
}
