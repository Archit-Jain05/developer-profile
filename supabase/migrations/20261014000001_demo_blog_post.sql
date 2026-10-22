-- A demo blog post, so /blog has something to show. Run once in the Supabase SQL
-- Editor (after 20261014000000_blog_posts.sql). Edit or delete it any time from
-- Admin > Blog. Running it twice does nothing the second time.

insert into public.posts (title, slug, excerpt, cover_url, tags, published, published_at, body)
values (
  'How I rebuilt this portfolio',
  'how-i-rebuilt-this-portfolio',
  'A signature that writes itself, a wall of projects that circles the text, and the one-character bug that turned my smoke red in production.',
  '/seed/projects/itara.jpg',
  array['React', 'Three.js', 'Design'],
  true,
  now(),
  $post$# Why rebuild it at all?

My old portfolio looked like every other portfolio: a centred column, a few cards, a gradient. It said nothing about how I work. So I rebuilt it around one idea: **show the work first, and let the page move like the things I build.**

This is a demo post. Edit or delete it from **Admin → Blog**.

## The opening

The first screen is my own signature, writing itself. I drew it once, traced the lines into smooth strokes and animate them in the order I would write them. No video, no library, just an SVG path being drawn.

Behind my name, a slow smoke moves with the pointer. It was built in a single WebGL shader, with a small grid of springs that push the smoke away from the cursor and let it drift back.

![Client sites, shown whole in the opening frame](/seed/projects/hophead.jpg)

## A wall that tells a story

Scrolling past the projects, the screenshots **file in from the left one by one**, wrap onto a circle around the text, turn together, and then leave in the order they arrived. Every panel follows the same path and sits an even distance from the next, which is what stops two of them landing on the same spot.

> Even spacing is the whole trick. Everything else is easing.

## Light and night

The site follows your device's light or dark setting, and the switch in the menu overrides it. Both themes come from a handful of colour variables, so the 3D scenes can read the theme every frame and change with the page.

## What went wrong

- **The smoke turned red in production.** The shader read the page colour by parsing a six-digit hex value, but the production build shortens `#ffffff` to `#fff`. The parser returned nonsense, which showed up as red. It worked perfectly in development, which is exactly why it took two tries to find.
- **The build failed on Vercel.** One package was imported but never declared, which pnpm does not forgive. Declaring it fixed it.
- **A shell quirk.** A username with a space in it broke a plugin's hooks until the path was quoted.

## What I would tell my past self

1. Test the production build, not just the dev server.
2. Measure animation maths before you animate it.
3. Keep one source of truth for colour.

Thanks for reading. If you are building something and want a second pair of hands, [get in touch](/contact).
$post$
)
on conflict (slug) do nothing;
