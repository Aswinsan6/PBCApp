import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApiResponse, Dashboard, Player, PlayerList, AttendanceRecord,
  AttendanceSummary, Fee, FeeSummary, Expense, Tournament, Fixture,
  Match, Jersey, Equipment, Sponsor, Report, GalleryPhoto, DocumentItem } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private get<T>(url: string, params?: any): Observable<T> {
    let p = new HttpParams();
    if (params) Object.entries(params).forEach(([k, v]) => { if (v != null) p = p.set(k, String(v)); });
    return this.http.get<any>(`${this.base}${url}`, { params: p }).pipe(
      map(r => {
        if (!r) throw new Error(`Empty response from ${url}`);
        // Handle both camelCase (success) and PascalCase (Success) from backend
        const ok = r.success ?? r.Success ?? true;
        const data = r.data ?? r.Data ?? r;
        if (!ok) throw new Error(r.message ?? r.Message ?? `API error: ${url}`);
        return data as T;
      }),
      catchError(err => throwError(() => err))
    );
  }
  private post<T>(url: string, body: any): Observable<T> {
    return this.http.post<ApiResponse<T>>(`${this.base}${url}`, body).pipe(
      map(r => {
        if (!r) throw new Error(`Empty response from ${url}`);
        return r.data;
      }),
      catchError(err => throwError(() => err))
    );
  }
  private put<T>(url: string, body: any): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.base}${url}`, body).pipe(
      map(r => r?.data),
      catchError(err => throwError(() => err))
    );
  }
  private delete<T>(url: string): Observable<T> {
    return this.http.delete<ApiResponse<T>>(`${this.base}${url}`).pipe(
      map(r => r?.data),
      catchError(err => throwError(() => err))
    );
  }

  // Dashboard
  getDashboard = () => this.get<Dashboard>('/dashboard');

  // Players
  getPlayers = () => this.get<PlayerList[]>('/players');
  getPlayer = (id: number) => this.get<Player>(`/players/${id}`);
  createPlayer = (body: any) => this.post<Player>('/players', body);
  updatePlayer = (id: number, body: any) => this.put<Player>(`/players/${id}`, body);
  deletePlayer = (id: number) => this.delete<any>(`/players/${id}`);
  uploadPhoto(id: number, file: File): Observable<string> {
    const fd = new FormData(); fd.append('photo', file);
    return this.http.post<ApiResponse<string>>(`${this.base}/players/${id}/photo`, fd).pipe(map(r => r.data));
  }

  // Attendance
  getAttendanceByDate = (date: string) => this.get<AttendanceRecord[]>(`/attendance/date/${date}`);
  getAttendanceSummary = (date: string) => this.get<AttendanceSummary>(`/attendance/summary/${date}`);
  getMonthlyOverview = (month: number, year: number) => this.get<AttendanceSummary[]>('/attendance/monthly-overview', { month, year });
  markAttendance = (body: any) => this.post<any>('/attendance', body);

  // Fees
  getFees = (playerId?: number, status?: string) => this.get<Fee[]>('/fees', { playerId, status });
  getFeeSummary = () => this.get<FeeSummary>('/fees/summary');
  createFee = (body: any) => this.post<Fee>('/fees', body);
  recordPayment = (body: any) => this.post<Fee>('/fees/payment', body);

  // Expenses
  getExpenses = (from?: string, to?: string) => this.get<Expense[]>('/expenses', { from, to });
  createExpense = (body: any) => this.post<Expense>('/expenses', body);
  updateExpense = (id: number, body: any) => this.put<Expense>(`/expenses/${id}`, body);
  deleteExpense = (id: number) => this.delete<any>(`/expenses/${id}`);
  claimExpense = (body: any) => this.post<Expense>('/expenses/claim', body);
  updateClaimStatus = (id: number, body: any) => this.put<Expense>(`/expenses/${id}/claim-status`, body);
  uploadBill(id: number, file: File): Observable<any> {
    const fd = new FormData(); fd.append('bill', file);
    return this.http.post<ApiResponse<any>>(`${this.base}/expenses/${id}/bill`, fd).pipe(map(r => r.data));
  }

  // Gallery
  getGallery = (tournamentId?: number) => this.get<GalleryPhoto[]>('/gallery', { tournamentId });
  uploadGallery(files: File[], caption: string, tournamentId: number | null): Observable<any> {
    const fd = new FormData();
    files.forEach(f => fd.append('files', f, f.name));
    if (caption) fd.append('caption', caption);
    if (tournamentId != null) fd.append('tournamentId', String(tournamentId));
    return this.http.post<ApiResponse<any>>(`${this.base}/gallery`, fd).pipe(map(r => r.data));
  }
  deleteGalleryPhoto = (id: number) => this.delete<any>(`/gallery/${id}`);
  getGalleryFile = (id: number) => this.http.get(`${this.base}/gallery/${id}/file`, { responseType: 'blob' });

  // Documents
  getDocuments = () => this.get<DocumentItem[]>('/documents');
  uploadDocument(file: File, title: string, category: string, description: string): Observable<any> {
    const fd = new FormData();
    fd.append('file', file, file.name);
    if (title) fd.append('title', title);
    fd.append('category', category);
    if (description) fd.append('description', description);
    return this.http.post<ApiResponse<any>>(`${this.base}/documents`, fd).pipe(map(r => r.data));
  }
  deleteDocument = (id: number) => this.delete<any>(`/documents/${id}`);
  getDocumentFile = (id: number) => this.http.get(`${this.base}/documents/${id}/file`, { responseType: 'blob' });

  // Tournaments
  getTournaments = () => this.get<Tournament[]>('/tournaments');
  getTournament = (id: number) => this.get<Tournament>(`/tournaments/${id}`);
  createTournament = (body: any) => this.post<Tournament>('/tournaments', body);
  updateTournament = (id: number, body: any) => this.put<Tournament>(`/tournaments/${id}`, body);
  deleteTournament = (id: number) => this.delete<any>(`/tournaments/${id}`);
  addFixture = (body: any) => this.post<Fixture>('/tournaments/fixtures', body);
  updateFixture = (id: number, body: any) => this.put<Fixture>(`/tournaments/fixtures/${id}`, body);
  deleteFixture = (id: number) => this.delete<any>(`/tournaments/fixtures/${id}`);
  updateFixtureResult = (id: number, body: any) => this.put<Fixture>(`/tournaments/fixtures/${id}/result`, body);
  getFixtures = (tournamentId: number) => this.get<Fixture[]>(`/tournaments/${tournamentId}/fixtures`);

  // Matches
  getMatches = () => this.get<Match[]>('/matches');
  getMatch = (id: number) => this.get<Match>(`/matches/${id}`);
  createMatch = (body: any) => this.post<Match>('/matches', body);
  deleteMatch = (id: number) => this.delete<any>(`/matches/${id}`);

  // Jerseys
  getJerseys = () => this.get<Jersey[]>('/jerseys');
  createJersey = (body: any) => this.post<Jersey>('/jerseys', body);
  assignJersey = (id: number, body: any) => this.post<Jersey>(`/jerseys/${id}/assign`, body);
  returnJersey = (id: number, body: any) => this.post<Jersey>(`/jerseys/${id}/return`, body);

  // Equipment
  getEquipment = () => this.get<Equipment[]>('/equipment');
  createEquipment = (body: any) => this.post<Equipment>('/equipment', body);
  updateEquipment = (id: number, body: any) => this.put<Equipment>(`/equipment/${id}`, body);

  // Sponsors
  getSponsors = () => this.get<Sponsor[]>('/sponsors');
  createSponsor = (body: any) => this.post<Sponsor>('/sponsors', body);
  updateSponsor = (id: number, body: any) => this.put<Sponsor>(`/sponsors/${id}`, body);

  // Reports
  getReports = () => this.get<Report[]>('/reports');
  generateReport = (body: any) => this.post<Report>('/reports/generate', body);
  downloadReport = (id: number) => this.http.get(`${this.base}/reports/${id}/download`, { responseType: 'blob' });

  // User management (Admin only)
  getUsers = () => this.get<any[]>('/users');
  createUser = (body: any) => this.post<any>('/users', body);
  updateUser = (id: string, body: any) => this.put<any>(`/users/${id}`, body);
  deleteUser = (id: string) => this.delete<any>(`/users/${id}`);
  deleteSponsor = (id: number) => this.delete<any>(`/sponsors/${id}`);

  // Public self-registration
  registerPlayer = (body: { fullName: string; email: string; password: string }) =>
    this.post<any>('/auth/register-player', body);
}
