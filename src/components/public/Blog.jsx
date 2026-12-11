import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useContent } from "../../hooks/useContent.js";
import { useSmoothScroll } from "../../hooks/useSmoothScroll.js";
import { fetchPost, fetchPosts, formatPostDate } from "../../lib/posts.js";
import { readingMinutes } from "../../lib/markdown.js";
import Backdrop from "./Backdrop.jsx";
import FooterBar from "./FooterBar.jsx";
import PostBody from "./PostBody.jsx";
import Nav from "./Nav.jsx";
import "./Blog.css";

/** Page shell shared by the blog list and a single post. */
function BlogShell({ title, children }) {
  const { content } = useContent();
  useSmoothScroll();
  const profile = content?.profile;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = title;
  }, [title]);

  if (!profile) return null;
  return (
    <>
      <Backdrop />
      <Nav
        resumeUrl={profile.resume_url}
        name={profile.full_name}
        githubUrl={profile.github_url}
        linkedinUrl={profile.linkedin_url}
      />
      <main className="blog">{children}</main>
      <footer className="blog__footer">
        <FooterBar profile={profile} />
      </footer>
    </>
  );
}

/** Loads something once, with a loading, failed and ready state. */
function useLoaded(load, key) {
  const [state, setState] = useState({ key, status: "loading", data: null });
  useEffect(() => {
    let alive = true;
    load()
      .then((data) => alive && setState({ key, status: "ready", data }))
      .catch(() => alive && setState({ key, status: "error", data: null }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? state : { key, status: "loading", data: null };
}

function Tags({ tags }) {
  if (!tags?.length) return null;
  return (
    <ul className="tags" aria-label="Tags">
      {tags.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function PostCard({ post, featured }) {
  return (
    <article
      className={`post-card${featured ? " post-card--featured" : ""}${post.cover_url ? "" : " post-card--no-cover"}`}
    >
      <Link to={`/blog/${post.slug}`} className="post-card__link">
        {post.cover_url && (
          <div className="post-card__cover">
            <img src={post.cover_url} alt="" loading={featured ? "eager" : "lazy"} />
          </div>
        )}
        <div className="post-card__text">
          <time className="post-card__date" dateTime={post.published_at}>
            {formatPostDate(post.published_at)}
          </time>
          <h2 className="post-card__title">{post.title}</h2>
          {post.excerpt && <p className="post-card__excerpt">{post.excerpt}</p>}
        </div>
      </Link>
      <Tags tags={post.tags} />
    </article>
  );
}

/** /blog: the newest post large, then the rest in a grid. */
export function BlogIndex() {
  const { status, data } = useLoaded(fetchPosts, "all");
  const posts = data ?? [];
  const [first, ...rest] = posts;

  return (
    <BlogShell title="Blog | Archit Jain">
      <div className="container">
        <header className="blog__head">
          <h1 className="blog__title">Blog</h1>
          <p className="blog__lede">Notes on what I build, what breaks and what I learn along the way.</p>
        </header>

        {status === "loading" && <p className="blog__note">Loading posts…</p>}
        {status === "error" && <p className="blog__note">Couldn't load the posts. Please try again in a moment.</p>}
        {status === "ready" && posts.length === 0 && <p className="blog__note">No posts yet. Check back soon.</p>}

        {first && <PostCard post={first} featured />}
        {rest.length > 0 && (
          <div className="blog__grid">
            {rest.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </BlogShell>
  );
}

/** /blog/:slug: cover, title, date and reading time, then the post. */
export function BlogPost() {
  const { slug } = useParams();
  const { status, data: post } = useLoaded(() => fetchPost(slug), slug);

  return (
    <BlogShell title={post ? `${post.title} | Archit Jain` : "Blog | Archit Jain"}>
      <div className="container">
        <Link to="/blog" className="link-in post__back">
          All posts
        </Link>

        {status === "loading" && <p className="blog__note">Loading…</p>}
        {(status === "error" || (status === "ready" && !post)) && (
          <p className="blog__note">That post doesn't exist, or it hasn't been published yet.</p>
        )}

        {post && (
          <article className="post">
            <header className="post__head">
              <Tags tags={post.tags} />
              <h1 className="post__title">{post.title}</h1>
              <p className="post__meta">
                <time dateTime={post.published_at}>{formatPostDate(post.published_at)}</time>
                <span>{readingMinutes(post.body)} min read</span>
              </p>
              {post.excerpt && <p className="post__excerpt">{post.excerpt}</p>}
            </header>
            {post.cover_url && (
              <figure className="post__cover">
                <img src={post.cover_url} alt="" />
              </figure>
            )}
            <div className="post__body">
              <PostBody source={post.body} />
            </div>
          </article>
        )}
      </div>
    </BlogShell>
  );
}
