// Sample content for the Explore pages (Groups, Videos, News, Courses).
// All people, groups, channels and outlets below are made up for demo purposes.

const px = (id, w = 600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const people = {
  sara: { name: "Sara Haddad", avatar: px(733872, 120) },
  omar: { name: "Omar Farouk", avatar: px(2379004, 120) },
  lina: { name: "Lina Mansour", avatar: px(3769021, 120) },
  james: { name: "James Carter", avatar: px(1043471, 120) },
  ravi: { name: "Ravi Menon", avatar: px(1516680, 120) },
  emma: { name: "Emma Wilson", avatar: px(774909, 120) },
  noah: { name: "Noah Becker", avatar: px(220453, 120) },
  maya: { name: "Maya Chen", avatar: px(1239291, 120) },
  karim: { name: "Karim Youssef", avatar: px(1222271, 120) },
  julia: { name: "Julia Romero", avatar: px(415829, 120) },
  tom: { name: "Tom Baker", avatar: px(1681010, 120) },
};

/* ───────────────────────── Groups ───────────────────────── */

export const groupCategories = ["All", "Tech", "Creative", "Lifestyle", "Business", "Outdoors"];

export const groups = [
  {
    id: 1, name: "React & Next.js Developers", category: "Tech", members: 48210, postsPerDay: 64,
    img: px(1181244), privacy: "Public", joined: true, mutual: 14, admin: people.omar,
    about: "Ask questions, share projects and stay current with React, Next.js and the wider frontend ecosystem.",
  },
  {
    id: 2, name: "Street & Travel Photography", category: "Creative", members: 21980, postsPerDay: 37,
    img: px(1264210), privacy: "Public", joined: true, mutual: 6, admin: people.lina,
    about: "Weekly photo challenges, gear talk and honest critique from photographers of every level.",
  },
  {
    id: 3, name: "Morning Lifters Club", category: "Lifestyle", members: 15340, postsPerDay: 22,
    img: px(841130), privacy: "Private", joined: true, mutual: 3, admin: people.james,
    about: "Strength training programs, form checks and accountability for people who train before work.",
  },
  {
    id: 4, name: "UI/UX Design Circle", category: "Creative", members: 33075, postsPerDay: 41,
    img: px(196644), privacy: "Public", joined: false, mutual: 9, admin: people.maya,
    about: "Portfolio reviews, design systems, Figma tips and job leads for product designers.",
  },
  {
    id: 5, name: "Startup Founders Network", category: "Business", members: 12890, postsPerDay: 18,
    img: px(3184291), privacy: "Private", joined: false, mutual: 11, admin: people.karim,
    about: "Founders helping founders: fundraising, hiring, first customers and everything in between.",
  },
  {
    id: 6, name: "Weekend Hikers", category: "Outdoors", members: 27410, postsPerDay: 29,
    img: px(1366919), privacy: "Public", joined: false, mutual: 5, admin: people.noah,
    about: "Trail reports, group hikes and route planning. All paces welcome.",
  },
  {
    id: 7, name: "Home Cooks United", category: "Lifestyle", members: 58920, postsPerDay: 85,
    img: px(1640777), privacy: "Public", joined: false, mutual: 17, admin: people.emma,
    about: "Share what you cooked tonight, swap recipes and get help when the sauce splits.",
  },
  {
    id: 8, name: "Data Science & Analytics", category: "Tech", members: 39650, postsPerDay: 33,
    img: px(590022), privacy: "Public", joined: false, mutual: 8, admin: people.ravi,
    about: "Python, SQL, dashboards and machine learning, with a weekly dataset challenge.",
  },
  {
    id: 9, name: "Personal Finance & Investing", category: "Business", members: 44120, postsPerDay: 52,
    img: px(6801648), privacy: "Public", joined: false, mutual: 4, admin: people.tom,
    about: "Budgeting, saving and long-term investing explained without the hype.",
  },
  {
    id: 10, name: "Book Club: One Chapter a Day", category: "Creative", members: 9870, postsPerDay: 12,
    img: px(1370295), privacy: "Public", joined: false, mutual: 2, admin: people.julia,
    about: "We read one chapter a day and talk about it in the evening thread. This month: classic sci‑fi.",
  },
  {
    id: 11, name: "Urban Cyclists", category: "Outdoors", members: 18760, postsPerDay: 20,
    img: px(100582), privacy: "Public", joined: false, mutual: 7, admin: people.noah,
    about: "Commuting tips, safe routes, bike maintenance and Sunday group rides.",
  },
  {
    id: 12, name: "Remote Workers Hub", category: "Business", members: 30540, postsPerDay: 26,
    img: px(4065876), privacy: "Public", joined: false, mutual: 10, admin: people.sara,
    about: "Remote job leads, home office setups and staying sane when your commute is ten steps.",
  },
];

export const groupActivity = [
  {
    id: 1, groupId: 1, author: people.omar, time: "35m",
    text: "Next.js 15 tip: if a server component calls headers() or cookies(), await them. The sync versions now warn in dev and will break later.",
    likes: 214, comments: 38,
  },
  {
    id: 2, groupId: 2, author: people.lina, time: "2h", img: px(2506923),
    text: "This week's challenge theme is \"Neon nights\". Here's my entry from last trip, shot handheld at 1/60. Post yours below!",
    likes: 532, comments: 71,
  },
  {
    id: 3, groupId: 3, author: people.james, time: "5h",
    text: "Day 30 of the 5×5 program done. Squat went from 80 kg to 105 kg. Consistency beats intensity, every time.",
    likes: 189, comments: 24,
  },
];

/* ───────────────────────── Videos ───────────────────────── */

export const videoCategories = ["All", "Tech", "Travel", "Fitness", "Food", "Music", "Lifestyle"];

export const featuredVideo = {
  id: 100, title: "Building a full-stack social app with Next.js 15 — from zero to deploy",
  channel: "CodeWithOmar", avatar: people.omar.avatar, views: "1.2M", time: "3 days ago",
  duration: "48:12", img: px(574071, 1000), category: "Tech",
  desc: "Authentication, a Postgres database, image uploads and real-time chat, step by step, in one session.",
};

export const videos = [
  { id: 1, title: "Tokyo at night: 48 hours in Shinjuku and Shibuya", channel: "Maya Travels", avatar: people.maya.avatar, views: "456K", time: "2 weeks ago", duration: "22:10", img: px(2506923), category: "Travel" },
  { id: 2, title: "Inside a modern CPU: how billions of transistors work together", channel: "Silicon Explained", avatar: people.ravi.avatar, views: "2.3M", time: "1 month ago", duration: "17:45", img: px(1432675), category: "Tech" },
  { id: 3, title: "20-minute full-body workout, no equipment", channel: "Fit with James", avatar: people.james.avatar, views: "203K", time: "1 week ago", duration: "20:04", img: px(841130), category: "Fitness" },
  { id: 4, title: "The 15-minute Mediterranean salad I make every week", channel: "Emma's Kitchen", avatar: people.emma.avatar, views: "87K", time: "3 days ago", duration: "15:30", img: px(1640777), category: "Food" },
  { id: 5, title: "Lake Louise sunrise — 4K drone footage", channel: "Noah Outdoors", avatar: people.noah.avatar, views: "1.1M", time: "5 months ago", duration: "8:32", img: px(2662116), category: "Travel" },
  { id: 6, title: "Front row at the summer festival: full set highlights", channel: "LiveSound", avatar: people.karim.avatar, views: "640K", time: "6 days ago", duration: "31:18", img: px(1190297), category: "Music" },
  { id: 7, title: "I built my first PC — beginner's step-by-step guide", channel: "Silicon Explained", avatar: people.ravi.avatar, views: "910K", time: "2 months ago", duration: "26:40", img: px(3825581), category: "Tech" },
  { id: 8, title: "My minimalist home office setup for remote work", channel: "Sara Works Remote", avatar: people.sara.avatar, views: "132K", time: "4 days ago", duration: "11:05", img: px(4065876), category: "Lifestyle" },
  { id: 9, title: "Treadmill intervals that actually build endurance", channel: "Fit with James", avatar: people.james.avatar, views: "76K", time: "2 weeks ago", duration: "12:48", img: px(3768916), category: "Fitness" },
  { id: 10, title: "Hosting a dinner party for 10 on a budget", channel: "Emma's Kitchen", avatar: people.emma.avatar, views: "58K", time: "3 weeks ago", duration: "19:22", img: px(1395967), category: "Food" },
  { id: 11, title: "Concert crowd energy — why live music hits different", channel: "LiveSound", avatar: people.karim.avatar, views: "212K", time: "1 month ago", duration: "9:57", img: px(1105666), category: "Music" },
  { id: 12, title: "Cozy living room makeover under $500", channel: "Tom at Home", avatar: people.tom.avatar, views: "92K", time: "4 days ago", duration: "9:45", img: px(1866149), category: "Lifestyle" },
];

/* ───────────────────────── News ───────────────────────── */

export const newsCategories = ["Top stories", "Technology", "Business", "Science", "Sports", "Entertainment", "Health"];

export const newsArticles = [
  {
    id: 1, category: "Technology", source: "TechWire", time: "1h ago", readTime: "5 min",
    title: "Open-source AI models close the gap with commercial systems, new benchmark shows",
    excerpt: "A community-run evaluation of 40 language models found the best open models now trail the leaders by only a few points on reasoning tasks.",
    img: px(8386440, 1000), featured: true,
  },
  {
    id: 2, category: "Business", source: "Market Daily", time: "2h ago", readTime: "4 min",
    title: "Small businesses report strongest holiday sales in three years",
    excerpt: "Independent retailers credited online ordering and local delivery partnerships for the jump.",
    img: px(590022),
  },
  {
    id: 3, category: "Science", source: "Science Now", time: "3h ago", readTime: "6 min",
    title: "Terraced farming techniques cut soil loss by half in hillside trial",
    excerpt: "Researchers say centuries-old methods paired with modern sensors could help farmers adapt to heavier rainfall.",
    img: px(247599),
  },
  {
    id: 4, category: "Sports", source: "Sports Line", time: "4h ago", readTime: "3 min",
    title: "Record 42,000 runners finish the city marathon in cool, dry weather",
    excerpt: "Organisers added extra water stations and a new finish-line festival for families.",
    img: px(2402777),
  },
  {
    id: 5, category: "Entertainment", source: "Screen & Stage", time: "5h ago", readTime: "4 min",
    title: "Independent cinemas see a comeback as audiences return for big-screen nights",
    excerpt: "Ticket sales at small theatres rose 18% this year, driven by themed screenings and festivals.",
    img: px(2774556),
  },
  {
    id: 6, category: "Health", source: "Wellbeing Weekly", time: "6h ago", readTime: "5 min",
    title: "Just 20 minutes of daily cardio linked to better sleep, study finds",
    excerpt: "Participants who exercised in the morning fell asleep faster and reported fewer night-time wake-ups.",
    img: px(3768916),
  },
  {
    id: 7, category: "Technology", source: "TechWire", time: "8h ago", readTime: "7 min",
    title: "Chipmakers race to build more efficient processors for laptops",
    excerpt: "New designs promise all-day battery life without giving up performance for creative work.",
    img: px(1432675),
  },
  {
    id: 8, category: "Business", source: "Market Daily", time: "9h ago", readTime: "5 min",
    title: "Remote and hybrid jobs now make up a third of new tech listings",
    excerpt: "Employers say flexible work helps them hire from a wider pool, while workers cite saved commuting time.",
    img: px(4065876),
  },
  {
    id: 9, category: "Science", source: "Science Now", time: "11h ago", readTime: "4 min",
    title: "Glacier-fed lakes are turning a brighter blue, satellite images show",
    excerpt: "Fine rock particles carried by meltwater are changing the colour of mountain lakes across the region.",
    img: px(2662116),
  },
  {
    id: 10, category: "Entertainment", source: "Screen & Stage", time: "12h ago", readTime: "3 min",
    title: "Summer festival line-up announced with over 80 acts across four stages",
    excerpt: "Early-bird tickets sold out within an hour; a second release is planned for next month.",
    img: px(1190297),
  },
  {
    id: 11, category: "Health", source: "Wellbeing Weekly", time: "1d ago", readTime: "6 min",
    title: "Home cooking linked to healthier eating habits in long-term survey",
    excerpt: "Families who cooked at least five evenings a week ate more vegetables and less processed food.",
    img: px(1640777),
  },
  {
    id: 12, category: "Business", source: "Market Daily", time: "1d ago", readTime: "4 min",
    title: "Housing starts rise as builders focus on smaller, energy-efficient homes",
    excerpt: "Demand for compact homes with solar panels and heat pumps continued to grow this quarter.",
    img: px(1115804),
  },
];

export const trendingTopics = [
  { tag: "#OpenSourceAI", posts: "128K" },
  { tag: "#CityMarathon", posts: "54K" },
  { tag: "#RemoteWork", posts: "41K" },
  { tag: "#SummerFestival", posts: "37K" },
  { tag: "#HomeCooking", posts: "22K" },
];

/* ───────────────────────── Courses ───────────────────────── */

export const courseCategories = ["All", "Development", "Design", "Data", "Business", "Photography", "Health"];

export const courses = [
  {
    id: 1, title: "Modern JavaScript: From Fundamentals to Advanced Patterns", category: "Development",
    instructor: people.omar, rating: 4.8, reviews: 12840, students: 86320, hours: 32, lessons: 214,
    level: "Beginner", price: 0, img: px(574071), bestseller: true, progress: 64,
  },
  {
    id: 2, title: "Python for Data Analysis with Pandas and SQL", category: "Data",
    instructor: people.ravi, rating: 4.7, reviews: 9310, students: 61450, hours: 24, lessons: 168,
    level: "Intermediate", price: 39.99, img: px(1181263), bestseller: true, progress: 28,
  },
  {
    id: 3, title: "UI/UX Design Essentials: Research, Wireframes and Prototypes", category: "Design",
    instructor: people.maya, rating: 4.9, reviews: 7020, students: 40210, hours: 18, lessons: 96,
    level: "Beginner", price: 29.99, img: px(196644), progress: 85,
  },
  {
    id: 4, title: "Business Analytics: Dashboards That Drive Decisions", category: "Data",
    instructor: people.sara, rating: 4.6, reviews: 3480, students: 21890, hours: 12, lessons: 74,
    level: "Intermediate", price: 24.99, img: px(590022),
  },
  {
    id: 5, title: "Investing 101: Build a Long-Term Portfolio", category: "Business",
    instructor: people.tom, rating: 4.7, reviews: 5630, students: 38740, hours: 9, lessons: 52,
    level: "Beginner", price: 0, img: px(6801648),
  },
  {
    id: 6, title: "Street Photography Masterclass", category: "Photography",
    instructor: people.lina, rating: 4.8, reviews: 2910, students: 14560, hours: 11, lessons: 63,
    level: "All levels", price: 34.99, img: px(1264210), bestseller: true,
  },
  {
    id: 7, title: "Strength Training for Beginners: A 12-Week Plan", category: "Health",
    instructor: people.james, rating: 4.6, reviews: 4120, students: 27300, hours: 8, lessons: 48,
    level: "Beginner", price: 19.99, img: px(841130),
  },
  {
    id: 8, title: "SEO Fundamentals: Rank Higher and Grow Organic Traffic", category: "Business",
    instructor: people.karim, rating: 4.5, reviews: 3870, students: 25610, hours: 7, lessons: 41,
    level: "Beginner", price: 0, img: px(270637),
  },
  {
    id: 9, title: "Agile Project Management with Scrum and Kanban", category: "Business",
    instructor: people.julia, rating: 4.7, reviews: 6250, students: 33980, hours: 14, lessons: 88,
    level: "Intermediate", price: 44.99, img: px(3183150),
  },
  {
    id: 10, title: "Full-Stack Next.js: Auth, Databases and Deployment", category: "Development",
    instructor: people.omar, rating: 4.9, reviews: 4410, students: 19870, hours: 21, lessons: 132,
    level: "Advanced", price: 49.99, img: px(1181244), bestseller: true,
  },
  {
    id: 11, title: "Electronics & Computer Hardware Basics", category: "Development",
    instructor: people.noah, rating: 4.6, reviews: 1980, students: 11230, hours: 10, lessons: 57,
    level: "Beginner", price: 22.99, img: px(3825581),
  },
  {
    id: 12, title: "Emotional Intelligence at Work", category: "Health",
    instructor: people.emma, rating: 4.8, reviews: 3360, students: 22740, hours: 5, lessons: 30,
    level: "All levels", price: 0, img: px(6898859),
  },
];
