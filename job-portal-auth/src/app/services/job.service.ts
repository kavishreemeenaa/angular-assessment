import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Job, JobApplication } from '../models/job.model';
import { MOCK_JOBS } from '../data/mock-jobs';

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private jobs: Job[] = MOCK_JOBS;

  getJobs(): Observable<Job[]> {
    return of(this.jobs).pipe(delay(300));
  }

  getJobById(id: string): Observable<Job | undefined> {
    const job = this.jobs.find(j => j.id === id);
    return of(job).pipe(delay(200));
  }

  searchJobs(searchTerm: string, locationFilter: string): Observable<Job[]> {
    let filteredJobs = this.jobs;

    if (searchTerm && searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filteredJobs = filteredJobs.filter(job =>
        job.title.toLowerCase().includes(term) ||
        job.company.toLowerCase().includes(term)
      );
    }

    if (locationFilter && locationFilter !== 'all') {
      filteredJobs = filteredJobs.filter(job =>
        job.location.toLowerCase() === locationFilter.toLowerCase()
      );
    }

    return of(filteredJobs).pipe(delay(200));
  }

  getUniqueLocations(): string[] {
    const locations = this.jobs.map(job => job.location);
    return [...new Set(locations)].sort();
  }

  submitApplication(application: JobApplication): Observable<{ success: boolean; message: string }> {
    console.log('Application submitted:', application);
    return of({
      success: true,
      message: 'Your application has been submitted successfully!'
    }).pipe(delay(1000));
  }
}
