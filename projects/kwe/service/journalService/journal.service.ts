import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../environments/environment';

/* =========================================================
   Interfaces
   ========================================================= */

export interface Journal {
  JournalID: string;
  JournalUserID: string;
  JournalDesc: string;
  JournalBanner: string;
}

@Injectable({ providedIn: 'root' })
export class JournalService {

  private readonly BASE = `${environment.endpoints.cerberus.baseV1}/journal`;

  constructor(
    private http: HttpClient) { 
      
    }

  /* =========================================================
     READ (random access)
     ========================================================= */

  getJournalByUserID(userID: string): Observable<Journal | null> {
    return this.http
      .get<{ Journal: Journal | null }>(`${this.BASE}`, {
        params: { UserID: userID }
      })
      .pipe(map(res => res.Journal ?? null));
  }

  /* =========================================================
     WRITE (create or overwrite)
     ========================================================= */

  setJournalDescription(
    userID: string,
    journalDesc: string,
    journalBanner: string
  ): Observable<boolean> {

    return this.http
      .post<any>(`${this.BASE}`, {
        UserID: userID,
        JournalDesc: journalDesc,
        JournalBanner: journalBanner
      })
      .pipe(map(() => true));
  }

}
