import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { User } from './models';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private initial: User[] = [
    { id: this.generateId(), name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', createdAt: new Date().toISOString() },
    { id: this.generateId(), name: 'Bob Martin', email: 'bob@example.com', role: 'Editor', createdAt: new Date().toISOString() },
    { id: this.generateId(), name: 'Clara Jim', email: 'clara@example.com', role: 'Viewer', createdAt: new Date().toISOString() }
  ];

  private usersSubject = new BehaviorSubject<User[]>(this.initial);
  users$ = this.usersSubject.asObservable();

  addUser(user: Omit<User, 'id' | 'createdAt'>) {
    const newUser: User = {
      ...user,
      id: this.generateId(),
      createdAt: new Date().toISOString()
    };
    const updated = [ ...this.usersSubject.value, newUser ];
    this.usersSubject.next(updated);
    return newUser;
  }

  private generateId() {
    return Math.random().toString(36).slice(2, 9);
  }
}
