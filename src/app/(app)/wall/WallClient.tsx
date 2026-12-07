"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, useState } from "react";
import Image from "next/image";
import { OfferCard } from "@/components/offers";
import { PageHeader, PartnerCard } from "@/components/shell";
import { Avatar, Button, Chip, GroupBadge, Notice, Verified, inputCls } from "@/components/ui";
import { sponsorFor, timeAgo, uid, useDb, userById, visiblePosts } from "@/lib/db";
import type { Post, PostCategory } from "@/lib/types";

const CATEGORIES: PostCategory[] = ["Opinion", "Advice", "Story", "Admissions guide", "Question"];
const FILTERS = ["All", ...CATEGORIES] as const;
const COVERS = ["/img/twenty.jpg", "/img/mmi.jpg", "/img/job.jpg", "/img/toronto.jpg", "/img/malaysia.jpg"];

export function WallClient() {
  const { db, me } = useDb();
  const params = useSearchParams();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [openId, setOpenId] = useState<string | null>(params.get("post"));

  let posts = visiblePosts(db, me);
  if (filter !== "All") posts = posts.filter((p) => p.category === filter);
  const story = sponsorFor(db, "wall-sponsored", me);
  const open = openId ? visiblePosts(db, me).find((p) => p.id === openId) : null;

  return (
    <>
      <PageHeader kicker="Members' board" title="The Wall" sub="Advice, stories, questions and opinion from verified winners. Post any time; the whole network can read and reply." />

      {me?.role === "alumni" && <WritingDesk startOpen={params.get("write") === "1"} />}

      <div className="mb-5 mt-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => <Chip key={f} active={f === filter} onClick={() => setFilter(f)}>{f}</Chip>)}
      </div>

      <div className="columns-1 gap-4 md:columns-2 xl:columns-3">
        {posts.map((p, i) => (
          <Fragment key={p.id}>
            <PostCard post={p} onOpen={() => setOpenId(p.id)} />
            {i === 5 && filter === "All" && <OfferCard offerId={me?.group === "junior" ? "ds-epaper" : "ds-digital"} className="mb-4 break-inside-avoid rounded-3xl" />}
            {i === 2 && story && filter === "All" && (
              <PartnerCard placementId="wall-sponsored" label={story.org.startsWith("The Daily Star") ? "From The Daily Star" : "Partner story"} className="mb-4 break-inside-avoid rounded-3xl" action={<span className="text-sm font-semibold text-brand">{story.cta} →</span>} />
            )}
          </Fragment>
        ))}
      </div>
      {posts.length === 0 && <p className="py-10 text-center text-sm text-muted">Nothing here yet.</p>}

      {open && <Reader post={open} onClose={() => setOpenId(null)} />}
    </>
  );
}

function PostCard({ post, onOpen }: { post: Post; onOpen: () => void }) {
  const { db } = useDb();
  const a = userById(db, post.authorId);
  return (
    <button onClick={onOpen} className="mb-4 block w-full break-inside-avoid overflow-hidden rounded-3xl bg-white text-left ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg">
      {post.image && <div className="relative aspect-[16/10]"><Image src={post.image} alt="" fill sizes="(max-width: 768px) 100vw, 360px" className="object-cover" /></div>}
      <div className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-brand">{post.category}</span>
        {post.status === "pending" && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">In review</span>}
      </div>
      <div className="headline mt-3 text-xl leading-snug">{post.title}</div>
      <p className="mt-2 line-clamp-4 text-sm text-ink/70">{post.body.replace(/\n+/g, " ")}</p>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted">
        {a && <Avatar name={a.name} group={a.group} size={24} />}
        <span className="font-semibold text-ink">{a?.name}</span>
        <span className="ml-auto">♥ {post.likes.length} · 💬 {post.comments.length}</span>
      </div>
      </div>
    </button>
  );
}

function Reader({ post, onClose }: { post: Post; onClose: () => void }) {
  const { db, me, update } = useDb();
  const [comment, setComment] = useState("");
  const a = userById(db, post.authorId);
  const liked = !!me && post.likes.includes(me.id);
  const patch = (fn: (p: Post) => Post) => update((d) => ({ ...d, posts: d.posts.map((p) => (p.id === post.id ? fn(p) : p)) }));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <article onClick={(e) => e.stopPropagation()} className="animate-pop h-full w-full max-w-2xl overflow-y-auto bg-[#fbfaf7] p-6 shadow-2xl sm:p-10">
        <button onClick={onClose} className="mb-6 text-sm font-semibold text-muted hover:text-ink">← Back to The Wall</button>
        {post.image && <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-2xl"><Image src={post.image} alt="" fill sizes="672px" className="object-cover" /></div>}
        <div className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand">{post.category}</div>
        <h1 className="headline mt-2 text-3xl leading-tight sm:text-4xl">{post.title}</h1>
        {a && (
          <Link href={`/profile/${a.id}`} className="mt-5 flex items-center gap-3">
            <Avatar name={a.name} group={a.group} size={42} />
            <span>
              <span className="flex items-center gap-1 font-semibold">{a.name} <Verified /> <GroupBadge group={a.group} className="ml-1" /></span>
              <span className="block text-xs text-muted">{a.headline} · {timeAgo(post.createdAt)}</span>
            </span>
          </Link>
        )}
        <div className="prose-body mt-8 font-serif text-[18px] leading-relaxed text-ink/90">
          {post.body.split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}
        </div>

        <div className="mt-8 flex items-center gap-3 border-t border-black/10 pt-4">
          <Button size="sm" variant={liked ? "primary" : "outline"} disabled={me?.role !== "alumni"} onClick={() => me && patch((p) => ({ ...p, likes: liked ? p.likes.filter((x) => x !== me.id) : [...p.likes, me.id] }))}>
            {liked ? "♥" : "♡"} {post.likes.length}
          </Button>
          {post.tags.map((t) => <span key={t} className="text-xs text-muted">#{t}</span>)}
          {me && (me.id === post.authorId || me.role === "editor") && (
            <button className="ml-auto text-xs text-muted underline hover:text-brand" onClick={() => { update((d) => ({ ...d, posts: d.posts.filter((p) => p.id !== post.id) })); onClose(); }}>Delete</button>
          )}
        </div>

        <h2 className="mt-8 text-[11px] font-bold uppercase tracking-[0.15em] text-muted">{post.comments.length} replies</h2>
        <ul className="mt-2 space-y-4">
          {post.comments.map((c) => {
            const ca = userById(db, c.authorId);
            return (
              <li key={c.id} className="flex gap-3">
                <Avatar name={ca?.name ?? "?"} group={ca?.group} size={30} />
                <div className="rounded-2xl bg-white px-4 py-2.5 ring-1 ring-black/5">
                  <div className="text-xs font-semibold">{ca?.name} <span className="font-normal text-muted">· {timeAgo(c.at)}</span></div>
                  <p className="text-sm">{c.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        {me?.role === "alumni" && (
          <form onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; patch((p) => ({ ...p, comments: [...p.comments, { id: uid(), authorId: me.id, text: comment.trim(), at: new Date().toISOString() }] })); setComment(""); }} className="mt-5 flex gap-2">
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a reply" className={inputCls} />
            <Button type="submit" variant="dark">Reply</Button>
          </form>
        )}
      </article>
    </div>
  );
}

function WritingDesk({ startOpen }: { startOpen: boolean }) {
  const { me, update } = useDb();
  const [open, setOpen] = useState(startOpen);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<PostCategory>("Advice");
  const [tags, setTags] = useState("");
  const [cover, setCover] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  if (!me) return null;

  const junior = me.group === "junior";
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;

  const publish = () => {
    const post: Post = {
      id: uid(), authorId: me.id, title: title.trim(), body: body.trim(), category,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(), likes: [], comments: [],
      ...(cover ? { image: cover } : {}),
      status: junior ? "pending" : "published",
      visibility: junior ? "members" : "public",
    };
    update((d) => ({ ...d, posts: [post, ...d.posts] }));
    setResult(junior ? "Sent for a quick check. Once approved, members (not the public) can read it." : "Published on The Wall.");
    setTitle(""); setBody(""); setTags(""); setCover(null); setOpen(false);
  };

  return (
    <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
      {!open ? (
        <button onClick={() => { setOpen(true); setResult(null); }} className="flex w-full items-center gap-4 text-left">
          <Avatar name={me.name} group={me.group} size={40} />
          <span className="headline flex-1 text-xl text-ink/40">What would you tell a younger winner?</span>
          <span className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">Write</span>
        </button>
      ) : (
        <div className="space-y-3">
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Headline" className="headline w-full border-0 bg-transparent text-3xl outline-none placeholder:text-ink/25" />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} placeholder="Write your piece. Leave a blank line between paragraphs." className="w-full resize-y rounded-2xl bg-[#faf8f4] p-4 font-serif text-[17px] leading-relaxed outline-none ring-1 ring-black/5 focus:ring-ink/30" />
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((c) => <Chip key={c} active={c === category} onClick={() => setCategory(c)}>{c}</Chip>)}
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags, comma separated" className="ml-auto w-48 rounded-full border border-black/10 px-3 py-1 text-xs" />
          </div>
          <div>
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-muted">Cover photo (optional)</div>
            <div className="flex gap-2">
              {COVERS.map((c) => (
                <button key={c} type="button" onClick={() => setCover(cover === c ? null : c)} className={`relative h-14 w-20 overflow-hidden rounded-lg ring-2 ${cover === c ? "ring-ink" : "ring-transparent opacity-70 hover:opacity-100"}`} aria-label="Choose cover photo">
                  <Image src={c} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
          {junior && <Notice tone="info">You are under 18, so a moderator checks posts first and only members can read them.</Notice>}
          <div className="flex items-center gap-3">
            <Button onClick={publish} disabled={!title.trim() || !body.trim()}>{junior ? "Send for checking" : "Publish"}</Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <span className="ml-auto text-xs text-muted">{words} words</span>
          </div>
        </div>
      )}
      {result && <Notice tone="ok" className="mt-4">{result}</Notice>}
    </div>
  );
}
