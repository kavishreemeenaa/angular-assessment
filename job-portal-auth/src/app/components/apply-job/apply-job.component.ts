import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { JobService } from '../../services/job.service';
import { Job, JobApplication } from '../../models/job.model';

@Component({
  selector: 'app-apply-job',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './apply-job.component.html',
  styleUrl: './apply-job.component.scss'
})
export class ApplyJobComponent implements OnInit {
  applicationForm: FormGroup;
  job = signal<Job | null>(null);
  isLoading = signal(true);
  isSubmitting = signal(false);
  isSubmitted = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private jobService: JobService
  ) {
    this.applicationForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)]],
      jobTitle: [{ value: '', disabled: true }],
      resumeUrl: ['', [Validators.pattern(/^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/)]]
    });
  }

  ngOnInit(): void {
    const jobId = this.route.snapshot.paramMap.get('jobId');
    if (jobId) {
      this.loadJob(jobId);
    } else {
      this.router.navigate(['/jobs']);
    }
  }

  loadJob(jobId: string): void {
    this.isLoading.set(true);
    this.jobService.getJobById(jobId).subscribe({
      next: (job) => {
        if (job) {
          this.job.set(job);
          this.applicationForm.patchValue({ jobTitle: job.title });
        } else {
          this.router.navigate(['/jobs']);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.router.navigate(['/jobs']);
      }
    });
  }

  onSubmit(): void {
    if (this.applicationForm.invalid) {
      this.applicationForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const application: JobApplication = {
      fullName: this.applicationForm.get('fullName')?.value,
      email: this.applicationForm.get('email')?.value,
      phoneNumber: this.applicationForm.get('phoneNumber')?.value,
      jobTitle: this.job()?.title || '',
      resumeUrl: this.applicationForm.get('resumeUrl')?.value || undefined
    };

    this.jobService.submitApplication(application).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        if (response.success) {
          this.isSubmitted.set(true);
          console.log('Application submitted successfully:', application);
        }
      },
      error: (error) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(error.message || 'Failed to submit application. Please try again.');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/jobs']);
  }

  get fullName() {
    return this.applicationForm.get('fullName');
  }

  get email() {
    return this.applicationForm.get('email');
  }

  get phoneNumber() {
    return this.applicationForm.get('phoneNumber');
  }

  get resumeUrl() {
    return this.applicationForm.get('resumeUrl');
  }
}
