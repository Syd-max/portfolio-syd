export const profile = {
  name: 'Muhammad Irsyad Andika',
  preferredName: 'Syad',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'm.irsyadandika@gmail.com',
  github: process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/Syd-max',
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || 'https://www.linkedin.com/in/irsyad-andika/',
};
export const skills = [
  { title: 'For the browser', items: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js'] },
  { title: 'Behind the scenes', items: ['Supabase', 'SQL', 'REST APIs'] },
  { title: 'Thinking in data', items: ['Python', 'Java', 'SQL', 'Data Analysis'] },
  { title: 'In the toolkit', items: ['GitHub', 'Vercel', 'Figma', 'VS Code'] },
];
