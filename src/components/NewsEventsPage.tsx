import { useEffect, useMemo, useState } from "react";
import { Bell, ExternalLink, RefreshCw, Search } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { newsEventsCopy, type NewsCategoryId, type NewsLanguage } from "../i18n/newsEvents";
import { newsEventsService, type NewsEventRecord, type NewsNotification } from "../services/newsEventsService";
import { getAlluriMandalOptions } from "../data/mandalOptions";
import { NewsFeaturedImage } from "./NewsFeaturedImage";
import { WhatsAppShare } from "./shared/WhatsAppShare";
import { usePortalDataRevision } from "../services/liveUpdates";

const categoryIds: NewsCategoryId[] = [
  "district", "mandal", "village", "program", "health", "education", "farmer",
  "job", "skill", "cultural", "sports", "community", "awareness",
];

function formatDate(value: string | undefined, language: NewsLanguage): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const locale = language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

function NewsMetadata({ event, language }: { event: NewsEventRecord; language: NewsLanguage }) {
  const copy = newsEventsCopy[language];
  return (
    <dl>
      <div><dt>{copy.category}</dt><dd>{copy.categories[event.category]}</dd></div>
      <div><dt>{copy.publishedAt}</dt><dd>{formatDate(event.publishedAt, language) || copy.notVerified}</dd></div>
      <div><dt>{copy.district}</dt><dd>{event.district || copy.notVerified}</dd></div>
      <div><dt>{copy.mandal}</dt><dd>{event.mandal || copy.notVerified}</dd></div>
      <div><dt>{copy.village}</dt><dd>{event.village || copy.notVerified}</dd></div>
      <div><dt>{copy.department}</dt><dd>{event.department || copy.notVerified}</dd></div>
    </dl>
  );
}

function EventCard({ event, language }: { event: NewsEventRecord; language: NewsLanguage }) {
  const copy = newsEventsCopy[language];
  const categoryLabel = copy.categories[event.category] ?? event.category;
  return (
    <article className="news-event-card">
      <Link className="news-event-image-link" to={`/news-events/${encodeURIComponent(event.id)}`} aria-label={`${copy.readMore}: ${event.title}`}>
        <NewsFeaturedImage image={event.featuredImage} category={event.category} categoryLabel={categoryLabel} illustrationLabel={copy.illustration} />
      </Link>
      <div className="news-event-card-content">
        <div className="news-event-card-kicker">
          <span>{categoryLabel}</span>
          {event.latest && <span className="news-latest">{copy.latest}</span>}
        </div>
        <h2><Link to={`/news-events/${encodeURIComponent(event.id)}`}>{event.title}</Link></h2>
        {event.description && <p className="news-event-excerpt">{event.description.length > 240 ? `${event.description.slice(0, 237).trimEnd()}…` : event.description}</p>}
        <NewsMetadata event={event} language={language} />
        <div className="news-event-card-actions">
          <Link className="news-read-more" to={`/news-events/${encodeURIComponent(event.id)}`}>{copy.readMore}</Link>
          {event.sourceLink && (
            <a href={event.sourceLink} target="_blank" rel="noopener noreferrer">
              {copy.officialSource}<ExternalLink aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function NewsEventsPage({ language }: { language: NewsLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = newsEventsCopy[language];
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<NewsCategoryId | "all">("all");
  const [date, setDate] = useState("");
  const [mandal, setMandal] = useState<string | "all">("all");
  const [village, setVillage] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [total, setTotal] = useState(0);
  const [events, setEvents] = useState<NewsEventRecord[]>([]);
  const [notifications, setNotifications] = useState<NewsNotification[]>([]);
  const [officialUpdates, setOfficialUpdates] = useState<NewsEventRecord[]>([]);
  const [officialLastUpdated, setOfficialLastUpdated] = useState("");
  const [officialFeedError, setOfficialFeedError] = useState("");
  const [officialLoading, setOfficialLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    void newsEventsService.searchPage({ search, category, date, mandal, village }, page, 12)
      .then((result) => {
        if (!active) return;
        setEvents(result.data);
        setPageCount(result.pagination.pages);
        setTotal(result.pagination.total);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setEvents([]);
        setLoadError(newsEventsService.errorMessage(error, copy.unavailable));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category, date, mandal, village, page, refreshCount, dataRevision, copy.unavailable]);

  useEffect(() => {
    let active = true;
    void newsEventsService.getNotifications()
      .then((items) => { if (active) setNotifications(items); })
      .catch((error: unknown) => {
        if (active) setLoadError(newsEventsService.errorMessage(error, copy.unavailable));
      });
    return () => { active = false; };
  }, [refreshCount, dataRevision, copy.unavailable]);

  useEffect(() => {
    let active = true;
    setOfficialLoading(true);
    void newsEventsService.getOfficialUpdates()
      .then((feed) => {
        if (!active) return;
        setOfficialUpdates(feed.data);
        setOfficialLastUpdated(feed.lastUpdated);
        setOfficialFeedError(feed.stale ? copy.officialUpdatesStale : "");
      })
      .catch((error: unknown) => {
        if (active) setOfficialFeedError(newsEventsService.errorMessage(error, copy.officialUpdatesError));
      })
      .finally(() => { if (active) setOfficialLoading(false); });
    return () => { active = false; };
  }, [refreshCount, dataRevision, copy.officialUpdatesError, copy.officialUpdatesStale]);

  useEffect(() => {
    const interval = window.setInterval(() => setRefreshCount((value) => value + 1), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const mandalOptions = useMemo(
    () => getAlluriMandalOptions(events.map((event) => event.mandal)),
    [events],
  );
  const visibleOfficialUpdates = useMemo(() => officialUpdates.filter((event) => {
    if (event.kind === "Notification") return false;
    if (category !== "all" && event.category !== category) return false;
    if (date && event.eventDate?.slice(0, 10) !== date) return false;
    if (mandal !== "all" && event.mandal !== mandal) return false;
    if (village.trim() && !event.village?.toLowerCase().includes(village.trim().toLowerCase())) return false;
    const query = search.trim().toLowerCase();
    return !query || [event.title, event.description, event.department, event.source]
      .some((value) => value?.toLowerCase().includes(query));
  }), [officialUpdates, category, date, mandal, village, search]);
  const allNotifications = useMemo(
    () => [...officialUpdates.filter((event) => event.kind === "Notification"), ...notifications],
    [officialUpdates, notifications],
  );

  function resetPage() {
    if (page !== 1) setPage(1);
  }

  return (
    <main className="news-events-page" id="main-content">
      <header className="news-events-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <section className="news-events-tools" aria-label={copy.search}>
        <label className="news-events-search">
          <Search aria-hidden="true" />
          <span className="sr-only">{copy.search}</span>
          <input value={search} onChange={(event) => { setSearch(event.target.value); resetPage(); }} type="search" placeholder={copy.searchPlaceholder} />
        </label>
        <label>
          <span>{copy.category}</span>
          <select value={category} onChange={(event) => { setCategory(event.target.value as NewsCategoryId | "all"); resetPage(); }}>
            <option value="all">{copy.allCategories}</option>
            {categoryIds.map((id) => <option key={id} value={id}>{copy.categories[id]}</option>)}
          </select>
        </label>
        <label>
          <span>{copy.date}</span>
          <input value={date} onChange={(event) => { setDate(event.target.value); resetPage(); }} type="date" aria-label={copy.date} />
        </label>
        <label>
          <span>{copy.mandal}</span>
          <select value={mandal} onChange={(event) => { setMandal(event.target.value); resetPage(); }}>
            <option value="all">{copy.allMandals}</option>
            {mandalOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label>
          <span>{copy.village}</span>
          <input value={village} onChange={(event) => { setVillage(event.target.value); resetPage(); }} placeholder={copy.villagePlaceholder} />
        </label>
        <button type="button" onClick={() => setRefreshCount((value) => value + 1)}>
          <RefreshCw aria-hidden="true" /> {copy.refresh}
        </button>
      </section>

      <div className="news-category-grid" aria-label={copy.category}>
        {categoryIds.map((id) => (
          <button
            type="button"
            key={id}
            className={category === id ? "active" : ""}
            aria-pressed={category === id}
            onClick={() => { setCategory(category === id ? "all" : id); resetPage(); }}
          >
            {copy.categories[id]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="news-events-loading" aria-label={copy.refresh}><span /><span /><span /></div>
      ) : loadError ? (
        <section className="news-events-unavailable" role="alert">
          <p>{loadError}</p>
        </section>
      ) : events.length > 0 ? (
        <section className="news-event-results" aria-label={copy.title}>
          {events.map((event) => <EventCard key={event.id} event={event} language={language} />)}
        </section>
      ) : (
        <section className="news-events-unavailable" role="status">
          <p>{copy.noEvents}</p>
        </section>
      )}

      <section className="news-official-updates" aria-labelledby="official-updates-heading">
        <div className="news-notification-heading">
          <div>
            <h2 id="official-updates-heading">{copy.officialUpdates}</h2>
            <p>{copy.officialUpdatesHint}</p>
            {officialLastUpdated && <p>{copy.lastVerified}: {formatDate(officialLastUpdated, language)}</p>}
          </div>
        </div>
        {officialFeedError && <p className="news-official-feed-error" role="alert">{officialFeedError}</p>}
        {officialLoading && officialUpdates.length === 0 ? (
          <p role="status">{copy.refresh}…</p>
        ) : visibleOfficialUpdates.length > 0 ? (
          <div className="news-event-results">
            {visibleOfficialUpdates.map((event) => (
              <article key={event.id}>
                <p>{copy.categories[event.category]}</p>
                <h2>
                  <a href={event.officialLink} target="_blank" rel="noopener noreferrer">
                    {event.title}<ExternalLink aria-hidden="true" />
                  </a>
                </h2>
                <p>
                  {copy.source}:{" "}
                  <a href={event.sourceLink} target="_blank" rel="noopener noreferrer">
                    {event.source}<ExternalLink aria-hidden="true" />
                  </a>
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="news-no-notifications" role="status">{copy.noOfficialUpdates}</p>
        )}
      </section>

      {!loading && !loadError && pageCount > 1 && (
        <nav className="news-events-pagination" aria-label="News pages">
          <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>{copy.previous}</button>
          <span>{page} {copy.pageOf} {pageCount} · {total}</span>
          <button type="button" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>{copy.next}</button>
        </nav>
      )}

      <section className="news-notification-centre" aria-labelledby="news-notifications-heading">
        <div className="news-notification-heading">
          <Bell aria-hidden="true" />
          <div>
            <h2 id="news-notifications-heading">{copy.notifications}</h2>
            <p>{copy.notificationHint}</p>
          </div>
        </div>
        {allNotifications.length > 0 ? (
          <div className="news-notification-grid">
            {allNotifications.map((item) => {
              const label = copy.notificationsLabels[item.notificationType ?? ""] ?? copy.categories[item.category] ?? item.category;
              const detailsUrl = `/news-events/${encodeURIComponent(item.id)}`;
              const officialUrl = item.origin === "officialDistrict" ? item.officialLink : undefined;
              return (
                <article key={item.id}>
                  {officialUrl ? (
                    <a className="news-notification-image" href={officialUrl} target="_blank" rel="noopener noreferrer" aria-label={`${copy.officialLink}: ${item.title}`}>
                      <NewsFeaturedImage image={item.featuredImage} category={item.category} categoryLabel={label} illustrationLabel={copy.illustration} />
                    </a>
                  ) : (
                    <Link className="news-notification-image" to={detailsUrl} aria-label={`${copy.readMore}: ${item.title}`}>
                      <NewsFeaturedImage image={item.featuredImage} category={item.category} categoryLabel={label} illustrationLabel={copy.illustration} />
                    </Link>
                  )}
                  <h3>
                    {officialUrl
                      ? <a href={officialUrl} target="_blank" rel="noopener noreferrer">{item.title}<ExternalLink aria-hidden="true" /></a>
                      : <Link to={detailsUrl}>{item.title}</Link>}
                  </h3>
                  <p>{copy.category}: {label}</p>
                  <p>{officialUrl ? copy.lastVerified : copy.publishedAt}: {formatDate(item.publishedAt, language) || copy.notVerified}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="news-no-notifications" role="status">{copy.noNotifications}</p>
        )}
      </section>
    </main>
  );
}

export function NewsEventDetailsPage({ language }: { language: NewsLanguage }) {
  const dataRevision = usePortalDataRevision();
  const { id = "" } = useParams();
  const copy = newsEventsCopy[language];
  const [event, setEvent] = useState<NewsEventRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    void newsEventsService.getEvent(id)
      .then((record) => { if (active) setEvent(record); })
      .catch((cause: unknown) => {
        if (!active) return;
        setEvent(null);
        setError(newsEventsService.errorMessage(cause, copy.detailsUnavailable));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, dataRevision, copy.detailsUnavailable]);

  if (loading) {
    return <main className="news-details-page" id="main-content"><p role="status">{copy.refresh}…</p></main>;
  }
  if (!event) {
    return (
      <main className="news-details-page" id="main-content">
        <Link className="news-details-back" to="/news-events">{copy.back}</Link>
        <section className="news-events-unavailable" role="alert"><p>{error || copy.detailsUnavailable}</p></section>
      </main>
    );
  }

  const categoryLabel = copy.categories[event.category] ?? event.category;
  const additionalImages = event.images.filter((image) => image.id !== event.featuredImage?.id);
  return (
    <main className="news-details-page" id="main-content">
      <Link className="news-details-back" to="/news-events">{copy.back}</Link>
      <article className="news-details-card">
        <NewsFeaturedImage image={event.featuredImage} category={event.category} categoryLabel={categoryLabel} illustrationLabel={copy.illustration} className="news-details-hero" />
        <div className="news-details-content">
          <p className="news-details-category">{categoryLabel}</p>
          <h1>{event.title}</h1>
          <NewsMetadata event={event} language={language} />
          {event.eventDate && <p className="news-details-event-date">{copy.eventDate}: {formatDate(event.eventDate, language)}</p>}
          {event.description && <div className="news-details-description"><p>{event.description}</p></div>}
          {(event.venue || event.organizer) && (
            <dl className="news-details-extra">
              {event.venue && <div><dt>{copy.venue}</dt><dd>{event.venue}</dd></div>}
              {event.organizer && <div><dt>{copy.organizer}</dt><dd>{event.organizer}</dd></div>}
            </dl>
          )}
          {additionalImages.length > 0 && (
            <section className="news-details-gallery">
              <h2>{copy.additionalPhotos}</h2>
              <div>
                {additionalImages.map((image) => (
                  <figure key={image.id}>
                    <NewsFeaturedImage image={image} category={event.category} categoryLabel={categoryLabel} illustrationLabel={copy.illustration} />
                    {image.caption && <figcaption>{image.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            </section>
          )}
          {event.sourceLink && (
            <p className="news-details-source">
              <span>{copy.source}: {event.source}</span>
              <a href={event.sourceLink} target="_blank" rel="noopener noreferrer">{copy.officialSource}<ExternalLink aria-hidden="true" /></a>
            </p>
          )}
          {event.officialLink && (
            <p className="news-details-source">
              <span>{copy.officialLink}</span>
              <a href={event.officialLink} target="_blank" rel="noopener noreferrer">{event.officialLink}<ExternalLink aria-hidden="true" /></a>
            </p>
          )}
          <WhatsAppShare title={event.title} text={event.description} />
        </div>
      </article>
    </main>
  );
}
