import { Component, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

import { UsersService } from '@kwe/service/usersService/users.service';
import { Login } from '../../types/loginTypes/login.types'

@Component({
  selector: 'app-component-users',
  imports: [FormsModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
})
export class UsersComponent implements OnDestroy {

  @Output() userSelected = new EventEmitter<string>();

  userRegex = '';
  users: Login[] = [];

  private scrollCursor: string | null = null;
  private fetching = false;
  private scrollDirection: 'up' | 'down' = 'down';

  selectedLoginID: string | null = null;

  private sub: Subscription;

  constructor(private usersService: UsersService) {

    // single source of truth
    this.sub = this.usersService.currentLogins$.subscribe(list => {
      this.users = list;
    });

  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  /* ---------- tracking ---------- */

  trackLoginFn(_: number, user: Login): string {
    return user.LoginUserID;
  }

  /* ---------- search ---------- */

  onRegexInput(): void {

    this.selectedLoginID = null;
    this.scrollCursor = null;

    // 🔑 context reset belongs here
    this.usersService.resetForContext(this.userRegex);

    this.fetch();

  }

  private fetch(): void {

    if (this.fetching) return;
    this.fetching = true;

    this.usersService
      .getLoginsChunk(this.userRegex, this.scrollCursor, this.scrollDirection)
      .subscribe({
        next: (users) => {

          if (users.length) {
            // cursor always moves forward in fetch direction
            this.scrollCursor = users[users.length - 1].LoginUserID;
          }

          this.fetching = false;
        },
        error: () => {
          this.fetching = false;
        }
      });

  }

  /* ---------- scrolling ---------- */

  onScroll(event: Event): void {

    const target = event.target as HTMLElement;
    const threshold = 100;

    const atBottom =
      target.scrollTop + target.offsetHeight >=
      target.scrollHeight - threshold;

    const atTop = target.scrollTop <= threshold;

    if (atBottom) {
      this.onScrollDown();
    } else if (atTop) {
      this.onScrollUp();
    }

  }

  onScrollDown(): void {
    this.scrollDirection = 'down';
    this.fetch();
  }

  onScrollUp(): void {
    this.scrollDirection = 'up';
    this.fetch();
  }

  /* ---------- selection ---------- */

  selectLogin(userID: string): void {

    if (!userID) {
      this.selectedLoginID = null;
      this.userSelected.emit('');
      return;
    }

    if (this.selectedLoginID === userID) {
      this.selectedLoginID = null;
      this.userSelected.emit('');
      return;
    }

    this.selectedLoginID = userID;
    this.userSelected.emit(userID);
  }

}
