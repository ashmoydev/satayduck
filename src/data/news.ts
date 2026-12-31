export interface NewsItem {
  /** The full address of the article. */
  url: string;
  /** Year-month-day. The newest shows first. */
  date: string;
  /** Your own comment on the article (optional). */
  note?: string;
  /** Only needed if the automatic title is missing or wrong. */
  title?: string;
  /** Only needed if the automatic thumbnail is missing, e.g. "/images/duck.jpg". */
  image?: string;
}

// Add an article by copying one of these blocks. Replace these two examples.
export const news: NewsItem[] = [
    {
    url: "https://openai.com/index/hugging-face-incident-and-the-road-ahead/",
    date: "2026-08-26",
    title: "The Hugging Face incident and the road ahead",
    image: "https://images.ctfassets.net/kftzwdyauwt9/7jbTfQbHvOuLnJtYMi64y4/12f03addd9350bb3b4c359071aab7e45/hero-dark-social-v6.png?w=1600&h=900&fit=fill",
  },
    {
    url: "https://github.com/withastro/astro",
    date: "2026-12-31",
    note: "The tool this blog is built with.",
  },
  {
    url: "https://github.com/microsoft/TypeScript",
    date: "2026-12-30",
  },
];
