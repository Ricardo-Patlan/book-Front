import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-book-cover',
  standalone: true,
  template: `
    <div class="cover" [class.thumb]="size === 'thumb'" [class.large]="size === 'large'">
      @if (!imageUrl || failed) {
        <div class="cover-fallback">
          <span class="cover-initial">{{ title.charAt(0) }}</span>
          @if (size !== 'thumb') {
            <span class="cover-title">{{ title }}</span>
          }
        </div>
      } @else {
        <img [src]="imageUrl" [alt]="title" (error)="failed = true" loading="lazy" />
      }
    </div>
  `,
})
export class BookCoverComponent {
  @Input() imageUrl: string | null | undefined = '';
  @Input() title = '';
  @Input() size: 'normal' | 'thumb' | 'large' = 'normal';
  failed = false;
}
