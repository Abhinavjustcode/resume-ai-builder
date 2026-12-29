// Realistic, fully-filled-out placeholder resume data, used ONLY to show what
// each template design actually looks like on the Templates picker page —
// this is never saved or sent anywhere, it's purely for preview purposes.
// You do NOT need to edit this file.

const SAMPLE_RESUME_DATA = {
  fullName: 'Priya Sharma',
  email: 'priya.sharma@email.com',
  phone: '+91 98765 43210',
  address: 'Bengaluru, India',
  linkedin: 'linkedin.com/in/priyasharma',
  github: 'github.com/priyasharma',
  jobCategory: 'Software Engineer',
  summary: 'Backend-focused software engineer with 4 years of experience designing and shipping distributed, event-driven systems used by enterprise clients. Skilled in Node.js, Java, and cloud infrastructure, with a track record of cutting deployment time, improving system reliability, and mentoring junior engineers.',
  education: [
    { degree: 'B.Tech in Computer Science', institution: 'National Institute of Technology, Surathkal', year: '2018 - 2022', percentage: '8.7 CGPA' },
    { degree: 'Higher Secondary (12th), PCM', institution: 'Delhi Public School', year: '2016 - 2018', percentage: '92%' },
  ],
  experience: [
    {
      role: 'Software Engineer II', company: 'TechNova Solutions', duration: 'Jul 2023 - Present', location: 'Bengaluru, India',
      description: 'Led migration of a legacy monolith to event-driven microservices using Node.js and Kafka, cutting deployment time by 40%\nBuilt a real-time analytics dashboard used by 50+ internal teams, reducing manual reporting effort by 15 hours/week\nDesigned and shipped a REST API layer serving 2M+ requests/day with 99.9% uptime\nMentored 2 junior engineers on code review standards and testing best practices\nPartnered with product and QA teams to reduce production incidents by 30% quarter-over-quarter',
    },
    {
      role: 'Software Engineer', company: 'CloudArc Systems', duration: 'Aug 2022 - Jun 2023', location: 'Remote',
      description: 'Built and maintained CI/CD pipelines with GitHub Actions and Docker, reducing release cycle time by 25%\nImplemented caching layer with Redis that cut average API response time from 800ms to 180ms\nCollaborated with a team of 6 engineers to migrate infrastructure from on-prem servers to AWS',
    },
  ],
  projects: [
    {
      title: 'Task Flow — Team Productivity App',
      description: 'Built a full-stack Kanban tool with real-time sync using React, Node.js, and Socket.io; reached 300+ signups in the first month of launch',
      link: 'taskflow-demo.com', githubLink: 'github.com/priyasharma/taskflow',
    },
    {
      title: 'Expense Tracker API',
      description: 'Designed a RESTful expense-tracking API with JWT auth and PostgreSQL, including automated test coverage above 85%',
      link: '', githubLink: 'github.com/priyasharma/expense-api',
    },
  ],
  skills: ['JavaScript', 'Node.js', 'Java', 'React', 'PostgreSQL', 'MongoDB', 'AWS', 'Docker', 'Kubernetes', 'Kafka', 'Redis', 'Git'],
  certifications: [
    { name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', date: 'Mar 2024', link: 'credly.com/badges/example1' },
    { name: 'Certified Kubernetes Application Developer (CKAD)', issuer: 'The Linux Foundation', date: 'Nov 2023', link: 'credly.com/badges/example2' },
  ],
  links: [
    { label: 'Portfolio', url: 'priyasharma.dev' },
  ],
};
