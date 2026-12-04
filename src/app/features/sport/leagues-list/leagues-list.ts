import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EXPORT_ROLE } from '../../../core/models/role';
import { HasRole } from '../../../shared/directives/has-role';
import { LeagueRow, PageRes, Sport } from '../sport';

@Component({
  selector: 'app-leagues-list',
  imports: [HasRole, DatePipe],
  templateUrl: './leagues-list.html',
  styleUrl: './leagues-list.css',
})
export class LeaguesList implements OnInit {
  private sport = inject(Sport);
  private router = inject(Router);

  exportRoles = EXPORT_ROLE;
  page = signal<PageRes<LeagueRow> | null>(null);
  loading = signal(false);
  error = signal('');
  keyword = signal('');
  size = 10;

  ngOnInit(): void {
    this.load(0);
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
    this.sport.leagues(index, this.size, this.keyword()).subscribe({
      next: (p) => {
        this.page.set(p);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(e.error?.message ?? 'Không tải được danh sách leagues');
        this.loading.set(false);
      },
    });
  }

  viewMatches(row: LeagueRow): void {
    this.router.navigate(['/matches'], {
      queryParams: { leagueShortcut: row.leagueShortcut, leagueSeason: row.leagueSeason },
    });
  }

  export(): void {
    this.sport.exportLeagues(this.keyword()); // export đúng theo bộ lọc đang áp dụng
  }
}
