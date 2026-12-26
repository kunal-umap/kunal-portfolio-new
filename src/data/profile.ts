import type { Profile, SectionId } from "../types/profile";

// Images: replace a file (or point its import at a new .jpg/.png/.webp) to change it everywhere.
// kunal.jpg is the original 400px photo; kunal-hd.jpg is it upscaled 4x (ESRGAN), kunal-cutout.webp has the background removed.
import photo from "../assets/images/kunal-hd.jpg";
import photoCutout from "../assets/images/kunal-cutout.webp";
import meditrackImage from "../assets/images/project-meditrack.svg";
import meetImage from "../assets/images/project-meet.svg";
import portfolioImage from "../assets/images/project-portfolio.svg";
// Project gallery placeholders — swap for real screenshots (any format Vite can import).
import meditrackRecords from "../assets/images/meditrack-records.svg";
import meditrackMobile from "../assets/images/meditrack-mobile.svg";
import meetSchedule from "../assets/images/meet-schedule.svg";
import meetLogin from "../assets/images/meet-login.svg";
import portfolioInbox from "../assets/images/portfolio-inbox.svg";
import portfolioExplore from "../assets/images/portfolio-explore.svg";
import incidentImage from "../assets/images/project-incident.svg";
import incidentAgents from "../assets/images/incident-agents.svg";
import incidentLogs from "../assets/images/incident-logs.svg";
import portfolioMakerImage from "../assets/images/project-portfolio-maker.svg";
import makerPublish from "../assets/images/maker-publish.svg";
import makerLanding from "../assets/images/maker-landing.svg";

/**
 * Single source of truth for everything written on the site.
 * All three designs render from this object — edit here, not in components.
 */
export const profile: Profile = {
  name: "Kunal Umap",
  shortName: "Kunal",
  initials: "KU",
  photo,
  photoCutout,
  role: "Software Developer",
  location: "Mumbai, India",
  timezone: "Asia/Kolkata",
  email: "kunalgumap@gmail.com",
  phone: "+91 96573 30840",
  availability: "Open to backend & full-stack roles",

  headline: "I build backend systems that banks trust with 300K requests a day.",
  headlineEmphasis: "300K requests a day",
  intro:
    "Java & Spring Boot developer moving decades-old banking logic onto fast, observable microservices.",

  about: [
    "I started in Electronics & Telecom — ESP32 boards, vision models on a Raspberry Pi — and found the part I loved most was the software tying it all together.",
    "At TCS I rebuild 15+ years of undocumented COBOL as Spring Boot services on Kafka, where a rounding error is a production incident. So I care about correctness, clear APIs and boring deployments.",
  ],

  stats: [
    { value: "300K+", label: "requests handled daily" },
    { value: "<100ms", label: "avg. response with Kafka" },
    { value: "40%", label: "faster API execution" },
    { value: "15+", label: "years of legacy logic migrated" },
  ],

  // Fill these in — links with an empty url are not rendered.
  socials: [
    { label: "GitHub", url: "https://github.com/kunal-umap/kunal-portfolio-new" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/kunal-umap/" },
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
        "Migrated legacy COBOL banking services to Spring Boot microservices.",
        "Own services handling 300K+ customer requests a day.",
        "Standardised REST APIs, cutting execution time by 40%.",
        "Event-driven processing on Kafka with sub-100 ms responses.",
        "Fixed DB deadlocks and locking issues for a 20% speed-up.",
        "Resolved critical production issues in tax and interest processing.",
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
        "Shipped React + TypeScript features for a supply-chain SaaS.",
        "Built backend services with NestJS and PostgreSQL.",
        "Worked across AWS (SES, RDS, Amplify, S3) and Jenkins CI/CD.",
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
        "Led a team of four on a real-time detection POC (YOLO, DeepFace).",
        "Built an assistive communication device MVP on ESP32.",
        "Prototyped sign-language-to-speech with TensorFlow.",
      ],
      stack: ["Python", "TensorFlow", "YOLO", "ESP32", "React"],
    },
  ],

  // Cards show a "Live demo" link only when liveUrl is filled in; repoUrl appears inside the project popup.
  projects: [
    {
      slug: "incident-investigator",
      title: "Production Incident Investigator",
      summary: "AI assistant that gathers the logs behind a production incident and suggests first steps.",
      highlights: [
        "An orchestrator hands work to small models that act as specialised agents",
        "Gathers the relevant logs and cites the source of each one",
        "Compares with previous incidents to suggest initial actions",
        "Read-only by design: it never changes anything in production",
      ],
      stack: ["Java", "Spring Boot", "Spring AI", "Gemini API", "React", "Docker"],
      image: incidentImage,
      description:
        "Checks for production incidents, gathers all the related logs with their sources, and suggests the initial actions to take by comparing against previous incidents. It never changes anything in production — it does the first round of analysis so the person on call can move faster.",
      gallery: [{ src: incidentAgents, caption: "Orchestrator delegating to agents" }, { src: incidentLogs, caption: "Collected logs with their sources" }],
      repoUrl: "",
      liveUrl: "",
    },
    {
      slug: "portfolio-maker",
      title: "Portfolio Maker",
      summary: "No-code portfolio builder: create, edit and publish a portfolio, then share it with one link.",
      highlights: [
        "Build and edit a portfolio without writing any code",
        "Publishing gives every portfolio a link to share",
        "Spring Boot API with JWT authentication and PostgreSQL",
        "Includes its own landing page for the product",
      ],
      stack: ["Java", "Spring Boot", "React", "TypeScript", "JWT", "PostgreSQL", "Docker"],
      image: portfolioMakerImage,
      description:
        "A site where anyone can make their own portfolio and edit it without touching code, then publish it and get a link they can share. The React + TypeScript front end sits on a Java Spring Boot backend with JWT authentication and PostgreSQL, all running in Docker.",
      gallery: [{ src: makerPublish, caption: "Published, with a link to share" }, { src: makerLanding, caption: "The product's landing page" }],
      repoUrl: "",
      liveUrl: "",
    },
    {
      slug: "meditrack",
      title: "MediTrack",
      summary:
        "Tracks glucose readings and medical records for diabetic patients.",
      highlights: [
        "Flask-based APIs integrated with a React.js front end",
        "MongoDB for patient and medical-record data",
      ],
      stack: ["React", "Node.js", "MongoDB", "Python", "Flask", "Streamlit"],
      image: meditrackImage,
      description:
        "Health monitoring app for diabetic patients — it tracks readings over time and keeps medical records in one place.",
      gallery: [{ src: meditrackRecords, caption: "Medical records" }, { src: meditrackMobile, caption: "Logging a reading on mobile" }],
      repoUrl: "",
      liveUrl: "",
    },
    {
      slug: "meet",
      title: "One-to-One Meet",
      summary:
        "Private, secure one-to-one video calls on a schedule.",
      highlights: [
        "JWT authentication with bcrypt password hashing",
        "React + Redux front end over a Node/Express + MongoDB API",
      ],
      stack: ["React", "Redux", "Node.js", "Express", "MongoDB", "JWT"],
      image: meetImage,
      description:
        "A private meeting platform for scheduled one-to-one calls, built with security as a first requirement.",
      gallery: [{ src: meetSchedule, caption: "Booking a slot" }, { src: meetLogin, caption: "Secure sign-in" }],
      repoUrl: "",
      liveUrl: "",
    },
    {
      slug: "portfolio",
      title: "This Portfolio",
      summary:
        "Four designs over one content file, plus a hardened Spring Boot inbox.",
      highlights: [
        "Rate limiting, honeypot and timing checks instead of a CAPTCHA",
        "PostgreSQL + Flyway, Dockerised, IPs stored only as keyed hashes",
      ],
      stack: ["React", "Three.js", "Spring Boot", "PostgreSQL", "Docker"],
      image: portfolioImage,
      description:
        "Four complete designs over one content file, plus a hardened Spring Boot inbox so recruiters can reach me directly — protected by rate limiting, a honeypot and timing checks instead of a CAPTCHA.",
      gallery: [{ src: portfolioInbox, caption: "Private admin inbox" }, { src: portfolioExplore, caption: "The Explore design: a drivable planet" }],
      repoUrl: "https://github.com/kunal-umap/kunal-portfolio-new",
      liveUrl: "https://kunal-umap.github.io/kunal-portfolio-new/",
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
