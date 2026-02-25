import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AvatarService {

  readonly endpoints = environment.endpoints;

  constructor(
    private http: HttpClient) {
  }

  sendImageFileToServer(imageFile: File): Observable<any> {

    const formData = new FormData();

    formData.append('avatar', imageFile);

    console.log(formData);

    return this.http.post(`${this.endpoints.auth.data}`, formData);

  }

  deleteImageFileFromServer(filename: string) {

    console.log(filename);

    return this.http.delete(`${this.endpoints.auth.data}/${filename}`);

  }

}

