import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

export interface User {
    _id: string;
    name: string;
    email: string;
    phone: string;
    countryCode: string;
    role: string;
    credits: number;
    active: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private apiUrl = `${environment.apiUrl}/auth`;
    private userSubject = new BehaviorSubject<User | null>(this.loadUserFromStorage());
    user$ = this.userSubject.asObservable();

    constructor(private http: HttpClient, private router: Router) { }

    private loadUserFromStorage(): User | null {
        try {
            const saved = localStorage.getItem('canal11_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    }

    register(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/register`, data).pipe(
            tap((res: any) => this.storeSession(res))
        );
    }

    login(email: string, password: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
            tap((res: any) => this.storeSession(res))
        );
    }

    private storeSession(res: any) {
        localStorage.setItem('canal11_token', res.token);
        localStorage.setItem('canal11_user', JSON.stringify(res.user));
        this.userSubject.next(res.user);
    }

    logout() {
        localStorage.removeItem('canal11_token');
        localStorage.removeItem('canal11_user');
        this.userSubject.next(null);
        this.router.navigate(['/login']);
    }

    /** Sync check — reads localStorage directly to avoid BehaviorSubject race */
    isLoggedIn(): boolean {
        return !!localStorage.getItem('canal11_token');
    }

    /** Sync check — reads localStorage directly for guards */
    isAdmin(): boolean {
        try {
            const saved = localStorage.getItem('canal11_user');
            if (!saved) return false;
            const user = JSON.parse(saved);
            return user?.role === 'admin';
        } catch {
            return false;
        }
    }

    getUser(): User | null {
        // Always return fresh from localStorage to avoid stale BehaviorSubject
        const fresh = this.loadUserFromStorage();
        if (fresh && (!this.userSubject.getValue() || this.userSubject.getValue()?._id !== fresh._id)) {
            this.userSubject.next(fresh);
        }
        return fresh;
    }

    updateLocalUser(partial: Partial<User>) {
        const current = this.loadUserFromStorage();
        if (current) {
            const updated = { ...current, ...partial };
            localStorage.setItem('canal11_user', JSON.stringify(updated));
            this.userSubject.next(updated);
        }
    }

    refreshUser(): Observable<any> {
        return this.http.get(`${this.apiUrl}/me`).pipe(
            tap((user: any) => {
                localStorage.setItem('canal11_user', JSON.stringify(user));
                this.userSubject.next(user);
            })
        );
    }
}
