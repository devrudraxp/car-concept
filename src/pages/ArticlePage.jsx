import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { articles } from "@/data/content";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import NotFoundPage from "@/pages/NotFoundPage";

export default function ArticlePage() {
  const { slug } = useParams();
  const article = articles.find((item) => item.slug === slug);
  useDocumentTitle(article ? article.title : "Article not found", article?.excerpt);
  if (!article) return <NotFoundPage />;
  const related = articles.filter((item) => item.slug !== slug).slice(0, 2);
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.excerpt, image: article.image, author: { "@type": "Organization", name: "CAR CONCEPT" }, publisher: { "@type": "Organization", name: "CAR CONCEPT" }, mainEntityOfPage: `/journal/${slug}`, inLanguage: "en-IN" };
  return (
    <main id="main-content" className="inner-page article-page">
      <article>
        <header className="article-hero"><div className="container"><Link to="/journal" className="text-link"><ArrowLeft size={16} /> Back to journal</Link><span className="eyebrow"><i />{article.category}</span><h1>{article.title}</h1><p>{article.intro}</p><div className="article-meta"><span>By CAR CONCEPT Editorial</span><span><Clock size={15} />{article.readTime}</span><span>Evergreen market guide</span></div></div></header>
        <div className="article-lead-image container"><img src={article.image} alt={article.title} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }} /></div>
        <div className="article-body container">
          <aside><span>IN THIS GUIDE</span>{article.sections.map((section, index) => <a href={`#section-${index + 1}`} key={section.heading}>0{index + 1} · {section.heading}</a>)}</aside>
          <div className="article-sections">
            {article.sections.map((section, index) => <section id={`section-${index + 1}`} key={section.heading}><span>0{index + 1}</span><h2>{section.heading}</h2><p>{section.body}</p></section>)}
            <div className="article-note"><strong>Editorial note</strong><p>This guide provides general research information, not financial, legal or mechanical advice. Confirm vehicle-specific details with authorised sources and qualified professionals.</p></div>
            <Link to="/products" className="btn-gold">Apply this guide to the collection <ArrowRight size={17} /></Link>
          </div>
        </div>
      </article>
      <section className="section-space related-articles"><div className="container"><h2>Continue reading</h2><div className="row g-4">{related.map((item) => <div className="col-md-6" key={item.slug}><Link to={`/journal/${item.slug}`} className="related-article"><span>{item.category}</span><h3>{item.title}</h3><strong>Read next <ArrowRight size={15} /></strong></Link></div>)}</div></div></section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </main>
  );
}
