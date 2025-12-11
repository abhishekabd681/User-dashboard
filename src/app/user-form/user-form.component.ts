import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators, FormsModule, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.css']
})
export class UserFormComponent implements OnInit {
  @Output() submitted = new EventEmitter<{ name: string; email: string; role: string }>();
  @Output() closed = new EventEmitter<void>();

  // Strongly typed form
  form!: FormGroup<{
    name: FormControl<string>;
    email: FormControl<string>;
    role: FormControl<string>;
  }>;

  roles = ['Admin', 'Editor', 'Viewer'];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: this.fb.control<string>('', {
        validators: [Validators.required, Validators.minLength(2)],
        nonNullable: true
      }),
      email: this.fb.control<string>('', {
        validators: [Validators.required, Validators.email],
        nonNullable: true
      }),
      role: this.fb.control<string>('Viewer', {
        validators: [Validators.required],
        nonNullable: true
      })
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitted.emit(this.form.getRawValue());
  }

  close() {
    this.closed.emit();
  }

  get name() { return this.form.controls.name; }
  get email() { return this.form.controls.email; }
  get role() { return this.form.controls.role; }
}
