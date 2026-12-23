import { publicAsset } from './public-asset';
import { useState } from 'react';
import { Button, Card, Collapse, Image, Link } from '@/components/merach-ui';
import editorial from '@/data/editorial.json';
import { articleSections, faqPanels } from '@/data/reading';
import './education.css';

export const Education = () => {
  const [seoOpen, setSeoOpen] = useState(false);

  const [firstArticle, ...restArticles] = articleSections;

  return (
    <div className="edu-editorial">
      <section className="edu-section edu-section--white" aria-labelledby="edu-benefits-title">
        <div className="page-width">
          <header className="edu-section-head">
            <h2 className="section-title" id="edu-benefits-title">
              {editorial.benefits.title}
            </h2>
            <p className="edu-section-desc">{editorial.benefits.description}</p>
          </header>
          <div className="edu-grid">
            {editorial.benefits.items.map((item) => (
              <Card key={item.title} className="collection-card edu-cell" padded={false} surface="white">
                <Image src={publicAsset(item.image)} alt="" aspectRatio="1 / 1" radius="none" />
                <div className="edu-card-body">
                  <h3 className="edu-card-title">{item.title}</h3>
                  <p className="edu-card-desc">{item.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="edu-section edu-section--warm" aria-labelledby="edu-guide-title">
        <div className="page-width">
          <header className="edu-section-head">
            <h2 className="section-title" id="edu-guide-title">
              {editorial.guide.title}
            </h2>
            <p className="edu-section-desc">{editorial.guide.description}</p>
          </header>
          <div className="edu-grid">
            {editorial.guide.items.map((item) => (
              <Card key={item.title} className="collection-card edu-cell" padded={false} surface="white">
                <picture className="edu-guide-media">
                  <source
                    media="(prefers-reduced-motion: reduce)"
                    srcSet={publicAsset(item.poster)}
                    type="image/webp"
                  />
                  <source type="image/avif" srcSet={publicAsset(item.animation)} />
                  <img className="edu-guide-img" src={publicAsset(item.image)} alt="" loading="lazy" decoding="async" />
                </picture>
                <div className="edu-card-body">
                  <h3 className="edu-card-title">{item.title}</h3>
                  <p className="edu-card-subtitle">{item.subtitle}</p>
                  <p className="edu-card-desc">{item.description}</p>
                  {item.link ? (
                    <Link variant="brand" className="edu-guide-link" href={item.link.href}>
                      {item.link.label}
                    </Link>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="edu-section edu-section--white" aria-labelledby="edu-service-title">
        <div className="page-width">
          <header className="edu-section-head edu-section-head--center">
            <h2 className="section-title" id="edu-service-title">
              {editorial.service.title}
            </h2>
          </header>
          <div className="edu-grid">
            {editorial.service.items.map((item) => (
              <Card key={item.label} className="collection-card edu-cell edu-service-card" surface="warm">
                <div className="edu-service-inner">
                  <Image src={publicAsset(item.image)} alt="" width={48} height={48} fit="contain" radius="none" />
                  <p className="edu-service-label">{item.label}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="edu-section edu-section--neutral" aria-labelledby="edu-faq-title">
        <div className="page-width">
          <header className="edu-section-head">
            <h2 className="section-title" id="edu-faq-title">
              {editorial.faqTitle}
            </h2>
          </header>
          <Card className="collection-card edu-faq-card" padded={false} surface="white">
            <div className="edu-faq-inner edu-faq">
              <Collapse items={faqPanels} />
            </div>
          </Card>
        </div>
      </section>

      <section
        className="edu-section edu-section--white"
        aria-label="Learn more about MERACH rowing machines for home"
      >
        <div className="page-width">
          <div className="edu-seo">
            <article className="edu-article">
              <h2 className="edu-article-title">{firstArticle.title}</h2>
              <div className="edu-prose">{firstArticle.body}</div>
            </article>
            <div id="edu-seo-extra" className="edu-seo-extra" hidden={!seoOpen}>
              {restArticles.map((section) => (
                <article className="edu-article" key={section.title}>
                  <h2 className="edu-article-title">{section.title}</h2>
                  <div className="edu-prose">{section.body}</div>
                </article>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              className="edu-more-button"
              aria-expanded={seoOpen}
              aria-controls="edu-seo-extra"
              onClick={() => setSeoOpen((open) => !open)}
            >
              {seoOpen ? 'Learn Less' : 'Learn More'}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

Education.displayName = 'Education';
