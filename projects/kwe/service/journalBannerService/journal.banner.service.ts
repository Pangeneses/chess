import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class JournalBannerService {

  readonly endpoints = environment.endpoints;

  constructor(
    private http: HttpClient) {
  }

  sendImageFileToServer(imageFile: File): Observable<any> {

    const formData = new FormData();

    formData.append('file', imageFile);

    return this.http.post(`${this.endpoints.cerberus.data}/banner`, formData);

  }

  deleteImageFileFromServer(filename: string) {

    return this.http.delete(`${this.endpoints.cerberus.data}${filename}`);

  }

}

