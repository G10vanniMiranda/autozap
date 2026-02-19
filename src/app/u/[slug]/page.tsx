import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServerClient } from "@/lib/supabase/server";

export default async function PublicBioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await supabaseServerClient();

  const [{ data: bio }, { data: links }] = await Promise.all([
    supabase.from("public_bio").select("*").eq("slug", slug).maybeSingle(),
    supabase.from("public_links").select("*").eq("slug", slug).order("position", { ascending: true }),
  ]);

  if (!bio) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl p-4">
      <section className="card space-y-4 text-center">
        {bio.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bio.avatar_url} alt={bio.title} className="mx-auto h-24 w-24 rounded-full object-cover" />
        ) : (
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-sky-100 text-xl font-bold text-sky-700">
            {bio.title.slice(0, 1)}
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold">{bio.title}</h1>
          {bio.bio ? <p className="mt-1 text-sm text-slate-600">{bio.bio}</p> : null}
        </div>

        <div className="space-y-2">
          {links?.map((link) => (
            <a key={`${link.slug}-${link.position}`} href={link.url} className="block rounded-lg border p-3 text-left hover:bg-slate-50">
              {link.label}
            </a>
          ))}
          {!links?.length ? <p className="text-sm text-slate-500">Nenhum link ativo.</p> : null}
        </div>

        <Link href={`/u/${slug}/orcamento`} className="inline-block rounded-lg bg-sky-700 px-4 py-2 text-white">
          Solicitar orçamento
        </Link>
      </section>
    </main>
  );
}
