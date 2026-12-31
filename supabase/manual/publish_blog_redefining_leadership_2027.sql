-- Ready-to-run publish script for: 2027 — The Year of Leadership: Redefining Leadership
-- Run in Supabase Dashboard > SQL Editor after the images are deployed on Vercel.

insert into public.wli_blog_posts (
  title,
  slug,
  excerpt,
  author,
  cover_image,
  cover_image_path,
  blocks,
  status,
  published_at
) values (
  '2027 — The Year of Leadership: Redefining Leadership',
  'redefining-leadership-2027',
  'Welcome to 2027 — the year you lead in every area of life. Why mere influence is not enough to define true leadership, and the five qualities that distinguish genuine leaders.',
  'Wisdom Leadership Initiatives',
  '/images/insights/redefining-leadership-2027/cover.jpg',
  '',
  $json$[
    {
      "id": "b1",
      "type": "callout",
      "text": "Welcome to 2027! The Year when you LEAD in every area of life. Each year is an opportunity to grow, build and make impact. In 2027, the Wisdom Scrolls will focus on raising transformational leaders and agents of change. Thus, our next series of blog posts will be examining different aspects of Leadership."
    },
    {
      "id": "b2",
      "type": "heading",
      "text": "Redefining Leadership"
    },
    {
      "id": "b3",
      "type": "quote",
      "text": "“Leadership is influence—nothing more, nothing less.” — John C. Maxwell"
    },
    {
      "id": "b4",
      "type": "paragraph",
      "text": "One of the definitions of leadership by the veteran leadership thinker John C. Maxwell is that ‘leadership is influence—nothing more, nothing less.’ By this definition, this foremost leadership expert distinguishes true leadership from merely holding a position, having a title, seniority, or other personal advantages, and narrows true leadership down to influence."
    },
    {
      "id": "b5",
      "type": "paragraph",
      "text": "Many years ago, I read a book titled The 100: A Ranking of the Most Influential Persons in History by Michael H. Hart. The author ranked historical figures in order of his perception of their influence. Personally, when I read the book, I disagreed with a number of things, including placing Jesus Christ in third place behind Muhammad and Isaac Newton, as well as putting Hitler on the list without qualifying the nature of his influence, among others."
    },
    {
      "id": "b6",
      "type": "paragraph",
      "text": "If we equate leadership directly to influence, then a discourse on influence would be assumed to be a discourse on leadership. But influence, like other forms of power, is double-edged. It can be wielded positively or negatively. Mere influence is not enough to make someone a genuine leader; the nature of the influence matters."
    },
    {
      "id": "b7",
      "type": "image",
      "url": "/images/insights/redefining-leadership-2027/double-edged-influence.jpg",
      "text": "Influence is double-edged — it can lead toward light and growth, or shadow and destruction."
    },
    {
      "id": "b8",
      "type": "heading",
      "text": "Is influence equal to leadership? Let us ask Hitler."
    },
    {
      "id": "b9",
      "type": "paragraph",
      "text": "Adolf Hitler led the Nazi Party and ruled Germany as a dictator. He was appointed Chancellor in 1933, and then consolidated absolute dictatorial power until he merged the offices of Chancellor and President in himself to become Führer."
    },
    {
      "id": "b10",
      "type": "paragraph",
      "text": "Hitler mastered propaganda, mass rallies, and emotional manipulation. He used eloquence to move crowds and his visions of grandeur to stir a nation—unfortunately, off a cliff into destruction. His ‘Divide and Conquer’ and ‘Chaos by Design’ techniques were employed to suppress subordinates by pitting his top officers against one another, preventing any single rival from gaining enough power to challenge him. He created a system where everyone competed for his approval and rewarded the person with the most extreme ideas and the most ruthless execution."
    },
    {
      "id": "b11",
      "type": "paragraph",
      "text": "Part of his Nazi ideology was a racial hierarchy that placed the Germanic race at the top, Slavs and others below as ‘subhuman,’ and Jews as the primary existential enemy to be eliminated—alongside Romani people, people with disabilities, and political dissidents. Hitler sparked World War II and orchestrated the Holocaust. The Holocaust claimed roughly 6 million Jews and 5 million others (including Soviet prisoners of war, Poles, Romani, and people with disabilities). World War II resulted in 50–60 million deaths in Europe alone, and about 70–85 million globally. In the final months of World War II, Hitler issued the ‘Nero Decree,’ ordering the destruction of Germany’s own infrastructure, factories, and supplies so that nothing would be left for the opposition to take over. In other words, ‘If Germany did not win the war, it did not deserve to survive’—he was determined to sacrifice all his people and nation to preserve his own ambition. He committed suicide in his Berlin bunker as Soviet forces closed in. The fact that Germany surrendered unconditionally after his death further proved that the war was driven by his personal ambition."
    },
    {
      "id": "b12",
      "type": "heading",
      "text": "Defining Leadership"
    },
    {
      "id": "b13",
      "type": "paragraph",
      "text": "Personally, I do not merely look at ‘The Influencer’ in determining who is a leader. I look at:"
    },
    {
      "id": "b14",
      "type": "image",
      "url": "/images/insights/redefining-leadership-2027/five-pillars-leadership.jpg",
      "text": "Five pillars of genuine leadership: adding value, empowering others, dutiful contribution, service, and igniting positive vision."
    },
    {
      "id": "b15",
      "type": "list",
      "text": "1. The Value Adder: A leader is one who makes people, a place, a thing, or a system better than he or she met them.\n2. The Empowerer of Others: A leader is one who inspires other people to become all they can be and, in the process, enables them to achieve both the corporate vision of the system and their own individual life purpose and vision.\n3. The Dutiful Contributor: A leader is anyone who plays his or her role and makes his or her contribution dutifully and fully to the overall performance of the system, unit, or place where he or she is positioned.\n4. The Servant of Relevance: A leader is one who has become relevant—and sometimes indispensable—through service.\n5. The Vision Igniter: A leader is one who sets other people on fire with his or her vision of a better future and makes them willingly run with it. The vision must be positive and make the people and the world better, not worse."
    }
  ]$json$::jsonb,
  'published',
  now()
)
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  author = excluded.author,
  cover_image = excluded.cover_image,
  cover_image_path = excluded.cover_image_path,
  blocks = excluded.blocks,
  status = excluded.status,
  published_at = coalesce(public.wli_blog_posts.published_at, excluded.published_at);
