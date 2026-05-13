import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { finalize } from 'rxjs';

import { ApiWrapperComponent } from '../api-wrapper/api-wrapper.component';

interface User {
  id: number;
  name: string;
  role: string;
}

@Component({
  selector: 'app-user-component',
  standalone: true,
  imports: [CommonModule, ApiWrapperComponent],
  templateUrl: './user.component.html',
  styleUrl: './user.component.css'
})
export class UserComponent implements OnInit {
  private readonly http = inject(HttpClient);

  users: User[] = [];
  loading = false;
  error: string | null = null;

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = null;
    this.users = [];

    this.http
      .get<User[]>('assets/users.json')
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (users) => {
          this.users = users;
        },
        error: () => {
          this.error = 'Unable to load users from assets/users.json.';
        }
      });
  }
}
