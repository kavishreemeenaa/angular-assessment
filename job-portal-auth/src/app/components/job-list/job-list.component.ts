import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { JobService } from '../../services/job.service';
import { Job } from '../../models/job.model';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './job-list.component.html',
  styleUrl: './job-list.component.scss'
})
export class JobListComponent implements OnInit {
  jobs = signal<Job[]>([]);
  filteredJobs = signal<Job[]>([]);
  isLoading = signal(true);
  searchTerm = signal('');
  selectedLocation = signal('all');
  locations = signal<string[]>([]);

  constructor(
    private jobService: JobService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadJobs();
    this.locations.set(this.jobService.getUniqueLocations());
  }

  loadJobs(): void {
    this.isLoading.set(true);
    this.jobService.getJobs().subscribe({
      next: (jobs) => {
        this.jobs.set(jobs);
        this.filteredJobs.set(jobs);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  onSearch(): void {
    this.filterJobs();
  }

  onLocationChange(location: string): void {
    this.selectedLocation.set(location);
    this.filterJobs();
  }

  private filterJobs(): void {
    this.jobService.searchJobs(this.searchTerm(), this.selectedLocation()).subscribe({
      next: (jobs) => {
        this.filteredJobs.set(jobs);
      }
    });
  }

  applyForJob(job: Job): void {
    this.router.navigate(['/apply', job.id]);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.selectedLocation.set('all');
    this.filteredJobs.set(this.jobs());
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
