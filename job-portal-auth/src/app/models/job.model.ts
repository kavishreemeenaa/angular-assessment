export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salary: string;
  type: string;
  postedDate: string;
}

export interface JobApplication {
  fullName: string;
  email: string;
  phoneNumber: string;
  jobTitle: string;
  resumeUrl?: string;
}
