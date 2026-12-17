import { useEffect, useMemo, useState } from "react";
import { Bell, ExternalLink, RefreshCw, Search } from "lucide-react";
import { newsEventsCopy, type NewsCategoryId, type NewsLanguage } from "../i18n/newsEvents";
import { newsEventsService, type NewsEventRecord, type NewsNotification } from "../services/newsEventsService";
import { WhatsAppShare } from "./shared/WhatsAppShare";
import { getAlluriMandalOptions } from "../data/mandalOptions";

const categoryIds: NewsCategoryId[] = [
  "district", "mandal", "village", "program", "health", "education", "farmer",
  "job", "skill", "cultural", "sports", "community", "awareness",
];

export default function NewsEventsPage({ language }: { language: NewsLanguage }) {
  const copy = newsEventsCopy[language];
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<NewsCategoryId | "all">("all");
  const [date, setDate] = useState("");
  const [mandal, setMandal] = useState<string | "all">("all");
  const [village, setVillage] = useState("");
  const [events, setEvents] = useState<NewsEventRecord[]>([]);
  const [notifications, setNotifications] = useState<NewsNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    Promise.all([
      newsEventsService.search({ search, category, date, mandal, village }),
      newsEventsService.getNotifications(),
    ]).then(([eventItems, notificationItems]) => {
      if (!active) return;
      setEvents(eventItems);
      setNotifications(notificationItems);
    }).catch((error: unknown) => {
      if (!active) return;
      setEvents([]);
      setNotifications([]);
      setLoadError(newsEventsService.errorMessage(error, copy.unavailable));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category, date, mandal, village, refreshCount]);
  const mandalOptions = useMemo(
    () => getAlluriMandalOptions(events.map((event) => event.mandal)),
    [events],
  );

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
          <input value={search} onChange={(event) => setSearch(event.target.value)} type="search" placeholder={copy.searchPlaceholder} />
        </label>
        <label>
          <span>{copy.category}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value as NewsCategoryId | "all")}>
            <option value="all">{copy.allCategories}</option>
            {categoryIds.map((id) => <option key={id} value={id}>{copy.categories[id]}</option>)}
          </select>
        </label>
        <label>
          <span>{copy.date}</span>
          <input value={date} onChange={(event) => setDate(event.target.value)} type="date" aria-label={copy.date} />
        </label>
        <label>
          <span>{copy.mandal}</span>
          <select value={mandal} onChange={(event) => setMandal(event.target.value)}>
            <option value="all">{copy.allMandals}</option>
            {mandalOptions.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label>
          <span>{copy.village}</span>
          <input value={village} onChange={(event) => setVillage(event.target.value)} placeholder={copy.villagePlaceholder} />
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
            onClick={() => setCategory(category === id ? "all" : id)}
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
          {events.map((event) => (
            <article key={event.id}>
              {event.latest && <span className="news-latest">{copy.latest}</span>}
              <h2>{event.title}</h2>
              {event.description && <p>{event.description}</p>}
              <dl>
                <div><dt>{copy.category}</dt><dd>{copy.categories[event.category]}</dd></div>
                <div><dt>{copy.eventDate}</dt><dd>{event.eventDate ?? copy.notVerified}</dd></div>
                <div><dt>{copy.venue}</dt><dd>{event.venue ?? copy.notVerified}</dd></div>
                <div><dt>{copy.organizer}</dt><dd>{event.organizer ?? copy.notVerified}</dd></div>
                <div><dt>{copy.mandal}</dt><dd>{event.mandal ?? copy.notVerified}</dd></div>
                <div><dt>{copy.village}</dt><dd>{event.village ?? copy.notVerified}</dd></div>
                <div><dt>{copy.source}</dt><dd>{event.source ?? copy.notVerified}</dd></div>
                <div><dt>{copy.lastVerified}</dt><dd>{event.lastVerified ?? copy.notVerified}</dd></div>
                <div><dt>{copy.officialLink}</dt><dd>
                  {event.officialLink ? <a href={event.officialLink} target="_blank" rel="noreferrer">{copy.officialLink}<ExternalLink aria-hidden="true" /></a> : copy.notVerified}
                </dd></div>
              </dl>
              <WhatsAppShare title={event.title} text={event.description} />
            </article>
          ))}
        </section>
      ) : (
        <section className="news-events-unavailable" role="status">
          <p>{copy.unavailable}</p>
        </section>
      )}

      <section className="news-notification-centre" aria-labelledby="news-notifications-heading">
        <div className="news-notification-heading">
          <Bell aria-hidden="true" />
          <div>
            <h2 id="news-notifications-heading">{copy.notifications}</h2>
            <p>{copy.notificationHint}</p>
          </div>
        </div>
        {notifications.length > 0 ? (
          <div className="news-notification-grid">
            {notifications.map((item) => (
              <article key={item.id}>
                <h3>{copy.notificationsLabels[item.category] ?? item.category}</h3>
                <p>{copy.lastVerified}: {item.lastVerified ?? copy.notVerified}</p>
                <p>{copy.source}: {item.source ?? copy.notVerified}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="news-no-notifications" role="status">{copy.noNotifications}</p>
        )}
      </section>

    </main>
  );
}
