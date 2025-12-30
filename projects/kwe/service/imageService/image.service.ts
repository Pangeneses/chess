import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ImageService {

  readonly endpoints = environment.endpoints;

  constructor(
    private http: HttpClient) {
  }

  sendImageFileToServer(imageFile: File): Observable<any> {

    const formData = new FormData();

    formData.append('file', imageFile);

    return this.http.post(`${this.endpoints.auth.baseV1}`, formData);

  }

  deleteImageFileFromServer(filename: string) {

    return this.http.delete(`${this.endpoints.auth.data}${filename}`);

  }

}

