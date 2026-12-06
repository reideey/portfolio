// ============================================================
//  YOUR COMSKIL OUTPUTS: edit this file to fill in the site.
// ============================================================
// One entry per output, in the order they appear in the showreel.
// Put each output's files in its own folder, e.g. outputs/03/cover.webp
//
//  title       Shown on the panel label and in the Output view.
//  kind        Short type label, e.g. "Speech", "Slide deck".
//  date        Any text, e.g. "Week 6" or "Oct 2026".
//  cover       Image shown on the carousel panel (optional). e.g. "outputs/01/cover.webp"
//  tone        Panel colour used until you add a cover.
//  original    Link for "Open original ↗" (Google Slides, Canva, Drive, PDF...). Optional.
//  media       The output itself. One of:
//                { type: "video", src: "outputs/01/speech.mp4", poster: "outputs/01/poster.webp", captions: "outputs/01/captions.vtt" }
//                { type: "video", youtube: "VIDEO_ID" }            ← unlisted YouTube works well for big videos
//                { type: "slides", slides: ["outputs/02/01.webp", "outputs/02/02.webp", ...] }
//                { type: "image", src: "outputs/03/infographic.webp", alt: "Describe the infographic" }
//                { type: "pdf", src: "outputs/04/report.pdf", cover: "outputs/04/page1.webp" }
//              Or a list of these, shown one under the other: [{ type: "video", ... }, { type: "slides", ... }]
//              Leave src/slides empty to show a placeholder.
//  week        e.g. "Weeks 10 & 11". topic: the course topic it belongs to.
//  group       "Solo" or "Group".
//  preTask     How you felt or what you expected going in.
//  objective   What the task asked you to do.
//  growth      Your main realization: what changed in how you think or work.
//  skills      A list of { name, desc } (desc is one line).
//  before      Your first attempt or old mindset, with the real mistakes.
//  after       What you changed and why.
//  beforeImage / afterImage  Optional picture shown above the Before / After text.
//              Any of these can be left empty ('' or []) and that part is hidden.

window.OUTPUTS = [
  {
    title: 'Communication Analysis',
    kind: 'Written analysis',
    date: "Sep 2026",
    tone: '#2B3A55',
    cover: 'outputs/01/cover.jpg',
    original: 'outputs/01/communication-analysis.pdf',
    media: { type: 'pdf', src: 'outputs/01/communication-analysis.pdf', cover: 'outputs/01/page.jpg' },
    week: "Weeks 1 to 3",
    topic: "The 8 C's of communication and Grice's Maxims",
    group: "Solo",
    preTask: "Honestly at first, it was pretty hard finding an email to use that would fit this task appropriately. Part of this reason was that I don't really engage too much in sharing/suggesting ideas or feedback. My academic/professional conversations usually consists of me just saying 'yes' and doing what is being asked of me. Looking back at this task, I never really thought that I would be able to identify things in the email that I could analyze. Nonetheless, I was excited to see if I could apply the topics (8 C's and Grice's Maxims) into this brief email interaction I had with my professor.",
    objective: "The objective was to assess your professional or academic communication experience by using the 8 C’s of Effective Communication and Grice’s Maxims.",
    growth: "This output made me realize that you can apply these communication concepts into interactions as brief as this. I also learned through this output that how following these concepts can impact what you hope to gain in these interactions. For example, my professor was able to accept my late output, and I believe me being polite and courteous helped achieve that. Finally, I learned how impactful these communication concepts are when it comes to structuring messages. If I had known these before, I could've avoided being vague and incomplete in this email exchange.",
    skills: [
      { name: "Applying 8 C's to my writing", desc: "I learned how to use the 8 C's to my advantage, helping me how to properly structure my messages." },
      { name: "Applying Grice's Maxims to my writing", desc: "I learned to be less vague, exercising the maxim of quantity to give more information and context." },
      { name: "Identifying communication concepts and reflecting", desc: "I learned how to properly analyze my messages connecting it to the communication concepts, and identify the correct actions and mistakes I did." },
    ],
    before: "I would've messaged late and be vague when sharing details. I would not think twice in how I message, and most times it would be too straight-forward; leaving a lot of questions.",
    after: "I learned that though I was courteous and respectful, I could've done better in providing more context and complete details. This output served as learning experience to remember the 8 C's and Grice's Maxims, especially when dealing with future academic/professional exchanges.",
  },
  {
    title: 'Quiz 1: Individual NPF and DC',
    kind: 'Data commentary',
    date: "Oct 2026",
    tone: '#4A3B2F',
    cover: 'outputs/02/cover.jpg',
    original: 'outputs/02/individual-npf-dc.pdf',
    media: { type: 'pdf', src: 'outputs/02/individual-npf-dc.pdf', cover: 'outputs/02/page.jpg' },
    week: "Weeks 4 to 6",
    topic: "Non-prose forms & Data commentary",
    group: "Solo",
    preTask: "During the discussion for this topic, I had no idea that there was a proper way to do the description for these tables/figures, so I was excited to apply the format taught in this output. There were a lot of rules and details to remember when doing the table (e.g. location of the title, what to italicize/bold, the formatting of the table, etc.), so I also felt sort of nervous going into this.",
    objective: "The objective was to examine a non-prose form then to write a data commentary with proper formatting.",
    growth: "I realized how writing a data commentary to a table follows a proper format/structure, and how I could definitely apply these in future research papers when analyzing data. I also learned how to properly apply these business theories to help support my statements.",
    skills: [
      { name: "Formatting tables/figures", desc: "I learned how to pick out a good title and how to format the values, cells, and the table itself." },
      { name: "Structuring data commentary", desc: "I learned the proper way to write a cohesive and complete data commentary, that effectively shows understanding of the data's meaning and impact." },
      { name: "Applying theories", desc: "I learned how to connect concepts and theories to support statements when discussing data." },
    ],
    before: "I realized that before, I had no structure when discussing tables/figures. I had no direction when it came to formatting, and essentially just discussed whatever I could, which would end up looking messy or incomplete.",
    after: "The discussion on the proper format and structure we had definitely impacted this output, since it gave me a clear understanding and vision on what I wanted to achieve. In this output, I was able to properly identify what data to compare and highlight, which made it easy for me to do the discussion portion. This output serves as a reminder on how I should tackle data commentary and analysis in future works.",
  },
  {
    title: 'Quiz 1: Group NPF and DC',
    kind: 'Group presentation',
    date: "Oct 2026",
    tone: '#4A2F45',
    cover: 'outputs/03/cover.jpg',
    original: 'https://youtu.be/QkUntBNBihc',
    media: [
      { type: 'video', youtube: 'QkUntBNBihc' },
      { type: 'slides', slides: ['outputs/03/slide-01.jpg', 'outputs/03/slide-02.jpg', 'outputs/03/slide-03.jpg', 'outputs/03/slide-04.jpg', 'outputs/03/slide-05.jpg', 'outputs/03/slide-06.jpg', 'outputs/03/slide-07.jpg'] },
    ],
    week: "Weeks 4 to 6",
    topic: "Business research, non-prose forms and data commentary",
    group: "Group",
    preTask: "Prior to the task, I was a bit nervous seeing that it was the first time that my group and I would be working on a big project. I also had a rough feeling that it would be hard to find certain sales data for local businesses, so I was also nervous that I wouldn't be able to give a proper and cohesive report.",
    objective: "The objective was to analyze a set of data related to a business scenario, and to conduct research and apply proper data commentary.",
    growth: "The main learning point I achieved during this output was how to be creative or intuitive when it came to finding data. During the presentation itself, I learned how to discuss the data in a figure, going over the rationale, the sources used, and the formatting. During the output creation itself, I learned how to coordinate with my groupmates and assign tasks with one another to create an organized and complete output, which I can transfer into future group tasks.",
    skills: [
      { name: "Research & data finding", desc: "Finding the sales data for my part has taught me how to be creative and intuitive with my solutions." },
      { name: "Data reporting", desc: "I learned how to properly structure my message when discussing my part in the presentation (sales figure)." },
      { name: "Cooperation/teamwork", desc: "I learned how to properly coordinate and designate tasks to complete this output." },
    ],
    before: "Initially, I had a hard time finding sales data for the output, which made it difficult to create a proper data set that would be relevant to the group. Before the presentation itself, I also had no idea how to structure my message, or what to talk about now that I had the figure made.",
    after: "After a few days, I realized that I just had to be creative with my approach when finding data. I decided to go through Shopee, TikTok, and Lazada since they gave an estimate on how much product had been sold. Because of that, I was able to compile and categorize their products based on sales and give a relevant graph that would support our paper. In the presentation itself, I realized that I could talk about: how I gathered the data, what graph I decided to use, the rationale of the data, etc., which helped me structure my part in the presentation.",
  },
  {
    title: 'Mock Cover Letter and Resume',
    kind: 'Resume and cover letter',
    date: 'Dec 2026',
    tone: '#2F4A3B',
    cover: 'outputs/04/cover.jpg',
    original: 'outputs/04/resume-and-cover-letter.pdf',
    media: { type: 'pdf', src: 'outputs/04/resume-and-cover-letter.pdf', cover: 'outputs/04/page1.jpg' },
    week: 'Weeks 7 to 9',
    topic: 'Business research and employment communication',
    group: 'Solo',
    preTask: "I made a resume once before, back in Grade 11, but I hadn't made one since, so I was pretty nervous, as I wasn't sure if I had enough skills and experience to create a proper resume and cover letter.",
    objective: "The objective was to create a resume and cover letter aligned with the job I targeted.",
    growth: "I learned a lot about how to present myself through a resume that best shows my achievements and results. I learned to be concise and to focus on proving my skills rather than using fluff words. I also learned that despite having very little work experience, my school activities can still show a lot about my skills, which shows how much any productive activity can help in building rapport. Through that realization, I saw how important it is to be active in schoolwork and extracurricular activities, and I now make an effort to do more of them.",
    skills: [
      { name: "Tailoring my letter to the job posting", desc: "I found a job posting that aligned with my skills, and I was able to tailor my letter to fit what the business was looking for." },
      { name: "Resume layout and being results-oriented", desc: "I learned to be concise with my resume to better show results and skills, and how to structure it to look clean and professional." },
    ],
    beforeImage: 'outputs/04/resume-before.jpg',
    afterImage: 'outputs/04/resume-after.jpg',
    before: "At first, I was completely dumbfounded about what I could even put in my resume since I had very little work experience. Looking at this old resume I made in my SHS days, there was a lot of generic wording, and it didn't prove much of what I can actually do.",
    after: "After creating this updated resume, I learned a lot about how to properly show results through action verbs and quantified achievements. I also made a big change to the structure, making it look more professional and straight to the point, and cutting much of the empty space in my previous resume. This output also helped me see that activities I never thought would apply here, like my school projects, could be useful, so I learned to make use of them.",
  },
  {
    title: 'Quiz 2: Group Business Growth Strategy',
    kind: 'Group proposal',
    date: "Nov 2026",
    tone: '#3A3A40',
    cover: 'outputs/05/cover.jpg',
    original: 'outputs/05/business-growth-strategy.pdf',
    media: { type: 'pdf', src: 'outputs/05/business-growth-strategy.pdf', cover: 'outputs/05/page1.jpg' },
    week: "Weeks 10 to 11",
    topic: "Business growth strategy and proposal",
    group: "Group",
    preTask: "Prior to the task, I was a bit nervous since the task is a culmination of all the topics that we discussed during this term. I was also a bit worried about how my group and I would organize and designate tasks with one another, knowing that this is a relatively big output. Despite that, I was also excited to build a business strategy proposal since I'm also a business management student.",
    objective: "The objective was to create a business proposal that is visually appealing, strategic, persuasive, and financially realistic. I was tasked to do the first part (Visual & Brand Design).",
    growth: "The main learning point I had during this output was how to be creative with purpose. I designed the logo, brand visual elements, and packaging, making sure they were relevant and enhanced the brand's message and objective. Through the research I conducted in this output, I was able to learn how much brand design can influence consumer perception. Lastly, I learned how to connect theories/concepts in brand design to support the rationale behind it.",
    skills: [
      { name: "Brand design", desc: "I learned how to properly choose the colors, icons, text, etc. that would best align with the brand." },
      { name: "Packaging design", desc: "I learned how to create mock-ups of a suitable packaging design that would look both visually appealing and relevant to the brand." },
      { name: "Message design and theories", desc: "I learned how to think beyond visuals, finding meaning behind every decision/visual change and connecting it with concepts and business theories discussed in this course." },
    ],
    beforeImage: 'outputs/05/logo-before.jpg',
    afterImage: 'outputs/05/logo-after.jpg',
    before: "This was the first iteration of the logo I made; however, it felt bland to me and didn't stand out, since a lot of brands follow a similar style. I also had no direction when it came to the brand kit or the message that I wanted the 'Panadería Delight' brand to convey.",
    after: "After finding the direction I wanted the brand to take, I decided on this logo since it felt more distinct and better showcased the specialty of the brand. Not only that, I had a better idea of what direction to go for, and I was able to design the brand kit, packaging, and brand identity that align and connect with the design. I wanted the brand to stand out by creating a signature look. I also made sure to connect business theories/concepts to support these decisions.",
  },
  {
    title: 'Quiz 2: Group Reflection',
    kind: 'Group reflection',
    date: "Nov 2026",
    tone: '#2B3A55',
    cover: 'outputs/06/cover.jpg',
    original: 'outputs/06/quiz-2-reflection.pdf',
    media: { type: 'pdf', src: 'outputs/06/quiz-2-reflection.pdf', cover: 'outputs/06/page1.jpg' },
    week: "Weeks 10 to 11",
    topic: "8 C's and Grice's Maxims in group work",
    group: "Solo",
    preTask: "Prior to the task, I honestly thought this would be more of a peer-evaluation (rubric) type of output; however, it was more of a reflection and learning experience to see what my groupmates and I could have done better when it came to communicating.",
    objective: "The objective was to analyze and reflect on the interactions/communication the group had during the Quiz 2 output.",
    growth: "An important realization I had here was how I could've improved the way I communicated with my group. Though my group and I were able to designate tasks and complete the output, I can't help but think how much better and more cohesive our output could've been if we had communicated, engaged, and shared ideas more with one another. This reflection output serves as a reminder for me to communicate more in group outputs rather than be a passive participant.",
    skills: [
      { name: "Honest self-assessment", desc: "I learned to look at myself through a third-person lens, to see the mistakes I made and what to improve on in future works." },
      { name: "Constructive criticism", desc: "I learned to be constructive when criticizing not only myself but also my groupmates, in a way that's not negative but shows ways to improve." },
    ],
    before: "Before this output, I never really noticed how my group and I interacted when creating our Quiz 2 output. I realized that most of my groupmates and I did the bare minimum when it came to cooperating with each other.",
    after: "After this output, I realized what I needed to improve: I should speak up more during discussions and participate actively rather than passively. Though our work was complete, better communication could have helped create a more cohesive and complete output.",
  },
];
