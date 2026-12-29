// Predefined job categories and their commonly expected skills.
// You CAN edit this file yourself if you want to add more categories or
// skills — just follow the same pattern. Nothing else needs to change.

const JOB_CATEGORIES = {
  "Software Engineer": ["JavaScript", "Python", "Java", "Git", "Data Structures", "Algorithms", "SQL", "REST APIs"],
  "Web Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js", "Git", "Responsive Design"],
  "Data Scientist": ["Python", "R", "Machine Learning", "Pandas", "NumPy", "SQL", "Data Visualization", "Statistics"],
  "Data Analyst": ["Excel", "SQL", "Power BI", "Tableau", "Python", "Data Cleaning", "Statistics"],
  "Digital Marketing": ["SEO", "Google Analytics", "Social Media Marketing", "Content Strategy", "Email Marketing", "Google Ads"],
  "Graphic Designer": ["Photoshop", "Illustrator", "Figma", "Typography", "Branding", "Adobe XD"],
  "UI/UX Designer": ["Figma", "Wireframing", "User Research", "Prototyping", "Adobe XD", "Usability Testing"],
  "Product Manager": ["Roadmapping", "Agile", "Stakeholder Management", "User Stories", "Market Research", "Jira"],
  "Business Analyst": ["Requirements Gathering", "SQL", "Excel", "Process Mapping", "Stakeholder Communication"],
  "Mechanical Engineer": ["AutoCAD", "SolidWorks", "CAD Design", "Thermodynamics", "Manufacturing Processes"],
  "Electrical Engineer": ["Circuit Design", "MATLAB", "PCB Design", "Power Systems", "Embedded Systems"],
  "Civil Engineer": ["AutoCAD", "Structural Analysis", "Project Management", "Surveying", "Construction Management"],
  "Human Resources": ["Recruitment", "Onboarding", "Employee Relations", "HRIS", "Payroll", "Conflict Resolution"],
  "Sales": ["Lead Generation", "Negotiation", "CRM Software", "Client Relationship Management", "Cold Calling"],
  "Customer Support": ["Communication", "Problem Solving", "CRM Tools", "Conflict Resolution", "Ticketing Systems"],
  "Content Writer": ["SEO Writing", "Copywriting", "Research", "Editing", "Content Strategy"],
  "Finance / Accounting": ["Excel", "Financial Modeling", "Bookkeeping", "Tally", "Taxation", "Auditing"],
  "Teacher / Educator": ["Lesson Planning", "Classroom Management", "Curriculum Design", "Assessment", "Communication"],
  "Other": []
};

// Helper used by the builder page to populate the dropdown and suggestions
function getJobCategoryNames() {
  return Object.keys(JOB_CATEGORIES);
}

function getSuggestedSkills(category) {
  return JOB_CATEGORIES[category] || [];
}
