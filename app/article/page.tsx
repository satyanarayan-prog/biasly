import Link from "next/link";
import { UtilityBar, MainNav, Footer } from "@/components/home-page";
import { BiasMeter } from "@/components/ui/bias-meter";
import { Button } from "@/components/ui/button";
import {
  getArticleById,
  getArticles,
  getRelatedArticles,
} from "@/lib/supabase/queries/articles";
import { formatDate } from "@/lib/utils";

// Custom SVG Icons matching the "2px stroke, rounded caps" guideline
function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 stroke-current fill-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

function EllipsisIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 stroke-current fill-none" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 stroke-current fill-none" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

interface PageProps {
  searchParams: Promise<{ id?: string }> | { id?: string };
}

export default async function ArticleDetailsPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const id = resolvedSearchParams.id;
  
  let article = null;
  if (id) {
    article = await getArticleById(id);
  }
  
  // Fallback to latest article if none is found or if no ID is passed (ideal for verification)
  if (!article) {
    const latest = await getArticles(1);
    if (latest.length > 0) {
      article = latest[0];
    }
  }

  if (!article) {
    return (
      <main className="min-h-screen bg-[#F6F5F2] text-[var(--foreground)] flex flex-col justify-between">
        <div>
          <UtilityBar />
          <MainNav />
          <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-20 text-center">
            <h2 className="text-2xl font-bold mb-4">No analyzed articles found</h2>
            <p className="text-neutral-500 mb-8">Please run the scraping and analysis pipeline first.</p>
            <Link href="/">
              <Button variant="primary">Return Home</Button>
            </Link>
          </section>
        </div>
        <Footer />
      </main>
    );
  }

  const category = article.category || "General";
  const region = article.region || "Global";
  const author = article.author || "Reuters Staff";
  const dateFormatted = formatDate(article.published_date);

  const words = article.raw_text.split(/\s+/).length;
  const readTimeVal = Math.max(1, Math.ceil(words / 200));
  const readTime = `${readTimeVal} min read`;

  const paragraphs = article.raw_text.split(/\r?\n/).map(p => p.trim()).filter(Boolean);

  const analysis = article.article_analyses;
  const relatedArticles = analysis?.embedding
    ? await getRelatedArticles(article.id, analysis.embedding)
    : [];
  const relatedStories = relatedArticles.map((relatedArticle) => ({
    ...relatedArticle,
    category: relatedArticle.category || "General",
    region: relatedArticle.region || "Global",
    date: formatDate(relatedArticle.published_date),
    readTime: `${Math.max(1, Math.ceil(relatedArticle.raw_text.split(/\s+/).length / 200))} min read`,
  }));
  const left = analysis?.left_percentage ?? 33;
  const center = analysis?.center_percentage ?? 34;
  const right = analysis?.right_percentage ?? 33;
  
  // Overall bias label
  const biasLabel = analysis 
    ? `${analysis.bias_label} ${Math.max(analysis.left_percentage, analysis.center_percentage, analysis.right_percentage)}%`
    : "Unclear";

  const biasColor =
    analysis?.bias_label === "left" ? "text-[#B42318]" :
    analysis?.bias_label === "right" ? "text-[#1D4ED8]" :
    "text-[var(--foreground)]";

  // Derive counts for sidebar breakdown (based on 1 source for a single-article view)
  const leftCount = analysis?.bias_label === 'left' ? 1 : 0;
  const centerCount = analysis?.bias_label === 'center' ? 1 : 0;
  const rightCount = analysis?.bias_label === 'right' ? 1 : 0;
  const totalSources = 1;

  // Split AI summary sentences
  const aiSummaryBullets = analysis?.summary
    ? analysis.summary.split(/[.!?]\s+/).map(s => s.trim()).filter(Boolean).map(s => s.endsWith('.') ? s : s + '.')
    : ["Summary pending analysis."];

  // List of parsed sources (displays the original article's publisher)
  const sourceList = [
    { name: article.sources?.name || "Reuters", bias: analysis?.bias_label || "center" }
  ];

  return (
    <main className="min-h-screen bg-[#F6F5F2] text-[var(--foreground)] flex flex-col justify-between">
      <div>
        <UtilityBar />
        <MainNav />

        {/* Main Article container */}
        <section className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 pb-12 pt-6 sm:pt-10">
          
          {/* Breadcrumbs */}
          <div className="text-[12px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2 select-none">
            {category} • {region}
          </div>

          {/* Title */}
          <h1 className="text-h1 text-[var(--foreground)] leading-tight mb-4">
            {article.title}
          </h1>

          {/* Metadata Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#E5E7EB] pb-4 mb-6 gap-4 select-none">
            <div className="text-body-small text-[var(--text-secondary)] font-medium">
              <span>By <strong className="text-[var(--foreground)]">{author}</strong></span>
              <span className="mx-2">|</span>
              <span>{dateFormatted}</span>
              <span className="mx-2">|</span>
              <span>{readTime}</span>
            </div>
            
            {/* Action buttons */}
            <div className="flex items-center gap-4 text-body-small text-[var(--text-secondary)] font-medium">
              <button className="flex items-center gap-1.5 hover:text-[var(--foreground)] transition cursor-pointer">
                <span>Save</span>
                <BookmarkIcon />
              </button>
              <button className="flex items-center gap-1.5 hover:text-[var(--foreground)] transition cursor-pointer">
                <span>Share</span>
                <ShareIcon />
              </button>
              <button className="hover:text-[var(--foreground)] transition cursor-pointer">
                <EllipsisIcon />
              </button>
            </div>
          </div>

          {/* Desktop/Tablet Split layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Story Column */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Media Image */}
              <div className="space-y-2">
                {article.image_url ? (
                  <img 
                    src={article.image_url} 
                    alt={article.title} 
                    className="w-full h-auto rounded-[12px] object-cover border border-[#E5E7EB] aspect-[1.78/1]"
                  />
                ) : (
                  <div className="relative aspect-[1.78/1] w-full rounded-[12px] overflow-hidden bg-gradient-to-br from-neutral-100 to-neutral-200 border border-[#E5E7EB] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/5 flex items-center justify-center font-bold text-[#6B7280] select-none text-[18px]">
                      Image Placeholder
                    </div>
                  </div>
                )}
                <p className="text-[11px] text-[var(--text-secondary)] italic leading-normal select-none">
                  {article.title} – Photo: via {article.sources?.name || "Reuters"}
                </p>
              </div>

              {/* Bias Distribution Card */}
              <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-5 shadow-[var(--shadow-sm)] space-y-4">
                <div className="flex items-center gap-1.5 text-caption font-bold text-[var(--text-secondary)] uppercase tracking-wider select-none">
                  <span>Bias Distribution</span>
                  <InfoIcon />
                </div>
                <BiasMeter left={left} center={center} right={right} showRuler={false} />
                <div className="text-[13px] text-[var(--foreground)] font-semibold select-none">
                  {article.sources?.name || "Unknown"} publisher source
                </div>
              </div>

              {/* Story Body Paragraphs */}
              <div className="space-y-4 text-[16px] text-[var(--foreground)] leading-relaxed font-sans font-normal">
                {paragraphs.map((p, idx) => {
                  // Style the third paragraph as a pull quote
                  if (idx === 2) {
                    return (
                      <p key={idx} className="border-l-4 border-[#B42318] pl-4 italic text-[#6B7280] my-6 font-medium">
                        &ldquo;{p}&rdquo;
                      </p>
                    );
                  }
                  return <p key={idx}>{p}</p>;
                })}
              </div>

              {relatedStories.length > 0 ? (
              <div className="border-t border-[#E5E7EB] pt-8 space-y-6">
                <h2 className="text-h2 text-[var(--foreground)]">Related Articles</h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedStories.map((story) => (
                    <article key={story.id} className="p-3 bg-white rounded-[12px] border border-[#E5E7EB] shadow-sm flex gap-3 items-center hover:shadow-md transition duration-150">
                      {/* Related Image Thumbnail */}
                      <div className="h-16 w-16 shrink-0 rounded-[8px] overflow-hidden bg-neutral-100 flex items-center justify-center">
                        {story.image_url ? <img src={story.image_url} alt="" className="h-full w-full object-cover" /> : <svg viewBox="0 0 24 24" className="h-5 w-5 stroke-current fill-none" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="M21 15l-5-5L5 21" />
                        </svg>}
                      </div>
                      
                      {/* Related Details */}
                      <div className="space-y-1 min-w-0">
                        <div className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-semibold">
                          {story.source_name}
                        </div>
                        <div className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-semibold">
                          {story.category} • {story.region}
                        </div>
                        <h3 className="text-[13px] font-bold text-[var(--foreground)] leading-snug line-clamp-2 hover:text-blue-700">
                          <Link href={`/article?id=${story.id}`}>{story.title}</Link>
                        </h3>
                        <div className="text-[10px] text-[var(--text-secondary)] font-medium select-none">
                          {story.date} • {story.readTime}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
              ) : null}

            </div>

            {/* Right Sidebar Column */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Sidebar: Bias Analysis */}
              <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6 shadow-[var(--shadow-sm)] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3 select-none">
                  <div className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Bias Analysis</div>
                  <InfoIcon />
                </div>
                
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase select-none">Overall Bias</div>
                  <div className={`text-[24px] font-bold ${biasColor} leading-none capitalize`}>{biasLabel}</div>
                  <div className="text-[11px] text-[var(--text-secondary)] select-none">Based on AI-estimated framing models</div>
                </div>

                {/* Breakdown bars */}
                <div className="space-y-3 pt-1 select-none">
                  {/* Left */}
                  <div className="flex items-center justify-between text-caption font-bold">
                    <span className="text-[var(--text-secondary)] w-12">Left</span>
                    <span className="text-[#B42318] text-right font-bold w-12">{left}%</span>
                    <div className="h-2 bg-[#E5E7EB] rounded-full flex-1 ml-4 overflow-hidden">
                      <div className="bg-[#B42318] h-full rounded-full" style={{ width: `${left}%` }}></div>
                    </div>
                  </div>
                  {/* Center */}
                  <div className="flex items-center justify-between text-caption font-bold">
                    <span className="text-[var(--text-secondary)] w-12">Center</span>
                    <span className="text-[var(--foreground)] text-right font-bold w-12">{center}%</span>
                    <div className="h-2 bg-[#E5E7EB] rounded-full flex-1 ml-4 overflow-hidden">
                      <div className="bg-[#E5E7EB] border border-neutral-300 h-full rounded-full" style={{ width: `${center}%` }}></div>
                    </div>
                  </div>
                  {/* Right */}
                  <div className="flex items-center justify-between text-caption font-bold">
                    <span className="text-[var(--text-secondary)] w-12">Right</span>
                    <span className="text-[#1D4ED8] text-right font-bold w-12">{right}%</span>
                    <div className="h-2 bg-[#E5E7EB] rounded-full flex-1 ml-4 overflow-hidden">
                      <div className="bg-[#1D4ED8] h-full rounded-full" style={{ width: `${right}%` }}></div>
                    </div>
                  </div>
                </div>

                <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed select-none">
                  Our analysis is based on the political leaning of the publication and how the story is framed.
                </p>

                <Button variant="secondary" className="w-full">
                  How We Analyze Bias
                </Button>
              </div>

              {/* Sidebar: AI Summary */}
              <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6 shadow-[var(--shadow-sm)] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3 select-none">
                  <div className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">AI Summary</div>
                  <InfoIcon />
                </div>
                
                <div className="text-[11px] text-[var(--text-secondary)] font-medium -mt-2 select-none">
                  Generated {dateFormatted} • AI Model: {analysis?.model || "unclear"}
                </div>

                <ul className="list-disc list-outside pl-4 space-y-3 text-[13px] text-[var(--foreground)] leading-relaxed">
                  {aiSummaryBullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>

                <div className="space-y-4 pt-1 select-none">
                  <p className="text-[11px] text-[var(--text-secondary)] italic">
                    AI summaries are estimated and can make mistakes.
                  </p>
                  <Button variant="secondary" className="w-full">
                    Provide Feedback
                  </Button>
                </div>
              </div>

              {/* Sidebar: Source Breakdown */}
              <div className="bg-white rounded-[12px] border border-[#E5E7EB] p-6 shadow-[var(--shadow-sm)] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3 select-none">
                  <div className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Source Breakdown</div>
                  <InfoIcon />
                </div>

                <div className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider -mt-2 select-none">
                  {totalSources} Publisher Source
                </div>

                {/* Proportion counts bar */}
                <div className="space-y-3 pt-1 select-none">
                  {/* Left */}
                  <div className="flex items-center justify-between text-caption font-bold">
                    <span className="text-[var(--text-secondary)] w-12">Left</span>
                    <span className="text-[#B42318] text-right font-bold w-16">{leftCount} ({left}%)</span>
                    <div className="h-2 bg-[#E5E7EB] rounded-full flex-1 ml-4 overflow-hidden">
                      <div className="bg-[#B42318] h-full rounded-full" style={{ width: `${left}%` }}></div>
                    </div>
                  </div>
                  {/* Center */}
                  <div className="flex items-center justify-between text-caption font-bold">
                    <span className="text-[var(--text-secondary)] w-12">Center</span>
                    <span className="text-[var(--foreground)] text-right font-bold w-16">{centerCount} ({center}%)</span>
                    <div className="h-2 bg-[#E5E7EB] rounded-full flex-1 ml-4 overflow-hidden">
                      <div className="bg-[#E5E7EB] border border-neutral-300 h-full rounded-full" style={{ width: `${center}%` }}></div>
                    </div>
                  </div>
                  {/* Right */}
                  <div className="flex items-center justify-between text-caption font-bold">
                    <span className="text-[var(--text-secondary)] w-12">Right</span>
                    <span className="text-[#1D4ED8] text-right font-bold w-16">{rightCount} ({right}%)</span>
                    <div className="h-2 bg-[#E5E7EB] rounded-full flex-1 ml-4 overflow-hidden">
                      <div className="bg-[#1D4ED8] h-full rounded-full" style={{ width: `${right}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Sources List Table */}
                <div className="border border-[#E5E7EB] rounded-[8px] overflow-hidden bg-neutral-50/30 text-[12px] divide-y divide-[#E5E7EB]">
                  <div className="grid grid-cols-2 p-3 font-bold text-[var(--text-secondary)] uppercase text-[10px] tracking-wider select-none bg-neutral-50/80">
                    <div>Original Publisher</div>
                    <div className="text-right">Bias</div>
                  </div>
                  {sourceList.map((source, idx) => (
                    <div key={idx} className="grid grid-cols-2 p-3 items-center">
                      <div className="font-medium">{source.name}</div>
                      <div className={`text-right font-bold capitalize ${
                        source.bias === "left" ? "text-[#B42318]" :
                        source.bias === "right" ? "text-[#1D4ED8]" :
                        "text-[var(--text-secondary)]"
                      }`}>
                        {source.bias}
                      </div>
                    </div>
                  ))}
                </div>

                <Button variant="secondary" className="w-full">
                  View All Sources
                </Button>
              </div>

            </div>

          </div>
        </section>

        {/* Full-width Newsletter Banner */}
        <section className="bg-white border-t border-[#E5E7EB] py-12 px-6 shadow-sm border-b border-[#E5E7EB]">
          <div className="mx-auto max-w-[1280px] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h2 className="text-[20px] font-bold text-[var(--foreground)] tracking-tight">
                Stay Informed. Stay Balanced.
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] leading-none select-none">
                Get the top stories and bias analysis delivered to your inbox.
              </p>
            </div>
            
            <form className="flex w-full max-w-md items-center gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex h-10 w-full rounded-[8px] border border-[#E5E7EB] bg-white px-3 py-2 text-[14px] leading-tight text-[var(--foreground)] placeholder:text-[var(--text-secondary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0D0D0F]"
                required
              />
              <Button type="submit" variant="primary" className="shrink-0">
                Subscribe
              </Button>
            </form>
          </div>
        </section>

      </div>

      <Footer />
    </main>
  );
}
