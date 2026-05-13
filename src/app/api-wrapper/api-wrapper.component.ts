import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-api-wrapper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './api-wrapper.component.html',
  styleUrl: './api-wrapper.component.css'
})
export class ApiWrapperComponent implements OnChanges {
  @Input() loading = false;
  @Input() error: string | null = null;
  @Input() data: unknown[] | null = null;

  @Output() retry = new EventEmitter<void>();

  snackbarMessage = '';
  snackbarType: 'success' | 'error' = 'success';
  showSnackbar = false;

  get isEmpty(): boolean {
    return Array.isArray(this.data) && this.data.length === 0;
  }

  get hasData(): boolean {
    return Array.isArray(this.data) ? this.data.length > 0 : Boolean(this.data);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['error'] && this.error) {
      this.openSnackbar(this.error, 'error');
      return;
    }

    if ((changes['data'] || changes['loading']) && this.hasData && !this.loading && !this.error) {
      this.openSnackbar('Data loaded successfully.', 'success');
    }
  }

  onRetry(): void {
    this.retry.emit();
  }

  private openSnackbar(message: string, type: 'success' | 'error'): void {
    this.snackbarMessage = message;
    this.snackbarType = type;
    this.showSnackbar = true;

    window.setTimeout(() => {
      this.showSnackbar = false;
    }, 3000);
  }
}
