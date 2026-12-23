import type { Profile, SectionId } from "../types/profile";

/**
 * Single source of truth for everything written on the site.
 * All three designs render from this object — edit here, not in components.
 */
export const profile: Profile = {
  name: "Kunal Umap",
  shortName: "Kunal",
  initials: "KU",
  role: "Software Developer",
  location: "Mumbai, India",
  timezone: "Asia/Kolkata",
  email: "kunalgumap@gmail.com",
  phone: "+91 96573 30840",
  availability: "Open to backend & full-stack roles",

  headline: "I build backend systems that banks trust with 300K requests a day.",
  headlineEmphasis: "300K requests a day",
  intro:
    "Software developer working on Java, Spring Boot and event-driven microservices. Right now I'm moving decades-old banking logic off COBOL and onto services that are faster, observable and easier to change.",

  about: [
    "I started out in Electronics & Telecommunication, wiring ESP32 boards and training vision models on a Raspberry Pi. Somewhere between debugging firmware and shipping a React site for the same startup, I realised the part I enjoyed most was the software holding everything together.",
    "At Tata Consultancy Services I work on a core banking modernisation: reverse-engineering 15+ years of undocumented COBOL, then rebuilding it as Spring Boot services with Kafka in the middle. It's the kind of work where a rounding error in an interest calculation is a production incident, so I care a lot about correctness, clear APIs and boring, predictable deployments.",
    "Outside the day job I like building small full-stack products end to end — this site and its Spring Boot inbox included.",
  ],

  stats: [
    { value: "300K+", label: "requests handled daily" },
    { value: "<100ms", label: "avg. response with Kafka" },
    { value: "40%", label: "faster API execution" },
    { value: "15+", label: "years of legacy logic migrated" },
  ],

  // Fill these in — links with an empty url are not rendered.
  socials: [
    { label: "GitHub", url: "" },
    { label: "LinkedIn", url: "" },
    { label: "LeetCode", url: "" },
  ],

  experience: [
    {
      company: "Tata Consultancy Services",
      companyShort: "TCS",
      role: "Software Development Engineer",
      period: "Jan 2025 — Present",
      years: "2025 — now",
      location: "Mumbai",
      summary: "Core banking modernisation: legacy COBOL to Spring Boot microservices.",
      highlights: [
        "Migrated legacy COBOL banking services to distributed Spring Boot microservices by reverse-engineering 15+ years of undocumented business logic.",
        "Designed and maintain independent services handling 300K+ customer requests a day.",
        "Built standardised REST APIs with centralised error handling, cutting execution time by 40%.",
        "Introduced asynchronous, event-driven processing on Apache Kafka, keeping average response time under 100 ms.",
        "Diagnosed database deadlocks and row-level locking issues, improving execution time by 20%.",
        "Resolved critical production issues in tax and interest processing where calculations have to be exact.",
      ],
      stack: ["Java", "Spring Boot", "Kafka", "Oracle", "REST", "Microservices"],
    },
    {
      company: "Zuttoo Technologies",
      companyShort: "Zuttoo",
      role: "Software Intern",
      period: "Mar 2024 — Sep 2024",
      years: "2024",
      location: "Remote",
      summary: "SaaS supply-chain platform for an early-stage startup.",
      highlights: [
        "Built product features in React and TypeScript for a supply-chain management SaaS.",
        "Developed backend services with NestJS and PostgreSQL.",
        "Worked across AWS — SES, RDS, Amplify, S3 — and Jenkins CI/CD.",
        "Took part in user-story writing, schema design and architecture decisions.",
      ],
      stack: ["React", "TypeScript", "NestJS", "PostgreSQL", "AWS"],
    },
    {
      company: "Ksham Innovation",
      companyShort: "Ksham",
      role: "Software Intern",
      period: "Mar 2023 — Feb 2024",
      years: "2023",
      location: "Amravati",
      summary: "Hardware + ML prototypes for assistive technology.",
      highlights: [
        "Led a team of four building a real-time detection POC with Raspberry Pi, YOLO and DeepFace.",
        "Built an end-to-end MVP of an assistive communication device on ESP32 microcontrollers.",
        "Developed a sign-language-to-speech prototype with TensorFlow and Teachable Machine.",
        "Built the company website in React and Sass.",
      ],
      stack: ["Python", "TensorFlow", "YOLO", "ESP32", "React"],
    },
  ],

  projects: [
    {
      slug: "meditrack",
      title: "MediTrack",
      summary:
        "Health monitoring app for diabetic patients — tracks readings over time and keeps medical records in one place.",
      highlights: [
        "Flask-based APIs integrated with a React.js front end",
        "MongoDB for patient and medical-record data",
      ],
      stack: ["React", "Node.js", "MongoDB", "Python", "Flask", "Streamlit"],
      repoUrl: "",
      liveUrl: "",
    },
    {
      slug: "meet",
      title: "One-to-One Meet",
      summary:
        "A private meeting platform for scheduled one-to-one calls, built with security as a first requirement.",
      highlights: [
        "JWT authentication with bcrypt password hashing",
        "React + Redux front end over a Node/Express + MongoDB API",
      ],
      stack: ["React", "Redux", "Node.js", "Express", "MongoDB", "JWT"],
      repoUrl: "",
      liveUrl: "",
    },
    {
      slug: "portfolio",
      title: "This Portfolio",
      summary:
        "Three complete designs over one content file, plus a hardened Spring Boot inbox so recruiters can reach me directly.",
      highlights: [
        "Rate limiting, honeypot and timing checks instead of a CAPTCHA",
        "PostgreSQL + Flyway, Dockerised, IPs stored only as keyed hashes",
      ],
      stack: ["React", "Three.js", "Spring Boot", "PostgreSQL", "Docker"],
      repoUrl: "",
      liveUrl: "",
    },
  ],

  skills: [
    { name: "Languages", items: ["Java", "SQL", "JavaScript", "TypeScript", "Python"] },
    { name: "Backend", items: ["Spring Boot", "Spring Security", "REST APIs", "Microservices", "Kafka", "Multithreading"] },
    { name: "Data", items: ["Oracle PL/SQL", "PostgreSQL", "MySQL", "MongoDB"] },
    { name: "Frontend", items: ["React", "Redux", "Tailwind", "Sass"] },
    { name: "Tools & Cloud", items: ["Git", "Linux", "Docker", "AWS", "Jenkins"] },
    { name: "Concepts", items: ["Distributed systems", "Event-driven design", "DB optimisation", "Batch processing", "DSA"] },
  ],

  education: {
    school: "Government College of Engineering, Amravati",
    degree: "B.Tech, Electronics & Telecommunication",
    period: "2020 — 2024",
    grade: "CGPA 8.45 / 10",
  },
};

export const sections: { id: SectionId; label: string }[] = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export const visibleSocials = profile.socials.filter((s) => s.url.trim() !== "");
