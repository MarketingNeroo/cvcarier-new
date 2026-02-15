
export enum Language {
  TR = 'TR',
  EN = 'EN'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Campaign {
  id: string;
  subject: string;
  body: string;
  imageUrl?: string;
  tone: string;
  createdAt: string;
}

export interface CVData {
  language: Language | '';
  purpose: 'job' | 'intern' | 'volunteer' | '';
  isPaid?: boolean;
  personal: {
    photo?: string;
    fullName: string;
    birthDate: string;
    phone: string;
    email: string;
    address: string;
    linkedin: string;
    driverLicense: { has: boolean; type: string };
    militaryStatus: 'done' | 'deferred' | '';
  };
  summary: string;
  education: Array<{ id: string; school: string; department: string; startYear: string; endYear: string }>;
  experience: Array<{ id: string; company: string; position: string; years: string; description: string }>;
  skills: {
    languages: Array<{ id: string; name: string; level: string }>;
    tools: string;
    certifications: Array<{ id: string; name: string; org: string; year: string }>;
  };
  other: {
    projects: Array<{ id: string; name: string; details: string; investorSupport: boolean }>;
    hobbies: string;
  };
  account: {
    username: string;
    password: string;
    kvkk: boolean;
  };
}
