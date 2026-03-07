import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ContentService {
    private apiUrl = `${environment.apiUrl}/content`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    play(id: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/play/${id}`, {});
    }

    create(data: any): Observable<any> {
        return this.http.post(this.apiUrl, data);
    }

    delete(id: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`);
    }
}
