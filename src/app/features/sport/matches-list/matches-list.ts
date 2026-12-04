import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EXPORT_ROLE } from '../../../core/models/role';
import { HasRole } from '../../../shared/directives/has-role';
import { MatchRow, PageRes, Sport } from '../sport';

@Component({
  selector: 'app-matches-list',
  imports: [HasRole, DatePipe, RouterLink],
  templateUrl: './matches-list.html',
  styleUrl: './matches-list.css',
})
export class MatchesList {
  private sport = inject(Sport);
  private route = inject(ActivatedRoute);

  exportRoles = EXPORT_ROLE;
  shortcut = signal<string | null>(null);
  season = signal<string | null>(null);
  keyword = signal('');
  page = signal<PageRes<MatchRow> | null>(null);
  loading = signal(false);
  error = signal('');
  size = 10;

  constructor() {
    // Chạy ngay lần đầu và chạy lại mỗi khi query param đổi
    // (ví dụ từ Leagues bấm View matches, hoặc bấm "Bỏ lọc giải")
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((p) => {
      this.shortcut.set(p.get('leagueShortcut'));
      this.season.set(p.get('leagueSeason'));
      this.keyword.set(''); // đổi giải thì xóa từ khóa cũ
      this.load(0);
    });
  }

  search(value: string): void {
    this.keyword.set(value.trim());
    this.load(0); // tìm mới thì quay về trang đầu
  }

  clear(input: HTMLInputElement): void {
    input.value = '';
    this.search('');
  }

  load(index: number): void {
    this.loading.set(true);
    this.error.set('');
    this.sport.matches(this.shortcut(), this.season(), this.keyword(), index, this.size).subscribe({
      next: (p) => {
        this.page.set(p);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(e.error?.message ?? 'Không tải được danh sách matches');
        this.loading.set(false);
      },
    });
  }

  export(): void {
    // export đúng theo giải, mùa và từ khóa đang áp dụng
    this.sport.exportMatches(this.shortcut(), this.season(), this.keyword());
  }
}
