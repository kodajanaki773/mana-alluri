import { useEffect, useRef, useState, type FormEvent } from "react";
import { CloudRain, Crosshair, Droplets, ExternalLink, MapPin, Search, Wind } from "lucide-react";
import {
  getWeatherCondition,
  weatherCopy,
  type WeatherLanguage,
} from "../i18n/weather";
import { weatherService, type WeatherForecast, type WeatherLocation } from "../services/weatherService";

function formatNumber(value: number | null, missingValue: string, digits = 1): string {
  return value === null ? missingValue : value.toFixed(digits);
}

function formatForecastDate(date: string, language: WeatherLanguage): string {
  const locale = language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN";
  return new Date(`${date}T12:00:00`).toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function locationDescription(location: WeatherLocation): string {
  return [location.admin4, location.admin3, location.admin2, location.admin1, location.country]
    .filter((value): value is string => Boolean(value?.trim()))
    .filter((value, index, values) => values.indexOf(value) === index)
    .join(" · ");
}

export default function WeatherPage({ language }: { language: WeatherLanguage }) {
  const copy = weatherCopy[language];
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState<WeatherLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<WeatherLocation | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [searching, setSearching] = useState(false);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const searchController = useRef<AbortController | null>(null);
  const forecastController = useRef<AbortController | null>(null);

  useEffect(() => () => {
    searchController.current?.abort();
    forecastController.current?.abort();
  }, []);

  async function searchPlaces(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchTerm = query.trim();
    if (searchTerm.length < 2) {
      setError(copy.searchHint);
      return;
    }

    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    setSearching(true);
    setError("");
    setLocations([]);
    try {
      const results = await weatherService.searchLocations(searchTerm, language, controller.signal);
      if (controller.signal.aborted) return;
      setLocations(results);
      if (results.length === 0) setError(copy.noLocations);
    } catch {
      if (!controller.signal.aborted) setError(copy.serviceError);
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }

  async function loadForecast(location: WeatherLocation) {
    forecastController.current?.abort();
    const controller = new AbortController();
    forecastController.current = controller;
    setSelectedLocation(location);
    setForecast(null);
    setLoadingForecast(true);
    setError("");
    try {
      const result = await weatherService.getForecast(
        location.latitude,
        location.longitude,
        controller.signal,
      );
      if (!controller.signal.aborted) setForecast(result);
    } catch {
      if (!controller.signal.aborted) setError(copy.serviceError);
    } finally {
      if (!controller.signal.aborted) setLoadingForecast(false);
    }
  }

  function useCurrentLocation() {
    setError("");
    if (!navigator.geolocation) {
      setError(copy.locationUnavailable);
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        const location: WeatherLocation = {
          id: "browser-location",
          name: copy.currentLocation,
          country: "",
          countryCode: "",
          latitude: coords.latitude,
          longitude: coords.longitude,
        };
        void loadForecast(location);
      },
      (positionError) => {
        setLocating(false);
        if (positionError.code === positionError.PERMISSION_DENIED) {
          setError(copy.permissionDenied);
        } else if (positionError.code === positionError.POSITION_UNAVAILABLE) {
          setError(copy.locationUnavailable);
        } else if (positionError.code === positionError.TIMEOUT) {
          setError(copy.locationTimeout);
        } else {
          setError(copy.locationError);
        }
      },
      { enableHighAccuracy: false, maximumAge: 5 * 60 * 1000, timeout: 15 * 1000 },
    );
  }

  return (
    <main className="weather-page" id="main-content">
      <header className="weather-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <form className="weather-tools" onSubmit={(event) => void searchPlaces(event)}>
        <label>
          {copy.queryLabel}
          <input
            type="search"
            value={query}
            minLength={2}
            maxLength={100}
            autoComplete="off"
            placeholder={copy.queryPlaceholder}
            onChange={(event) => {
              setQuery(event.target.value);
              setLocations([]);
              setError("");
            }}
            required
          />
        </label>
        <button type="submit" disabled={query.trim().length < 2 || searching}>
          <Search aria-hidden="true" />
          {searching ? copy.searching : copy.search}
        </button>
        <button type="button" onClick={useCurrentLocation} disabled={locating}>
          <Crosshair aria-hidden="true" />
          {locating ? copy.locating : copy.locate}
        </button>
      </form>

      <p className="weather-privacy-note">{copy.privacyNote}</p>

      {locations.length > 0 && (
        <section className="weather-search-results" aria-labelledby="weather-results-title">
          <h2 id="weather-results-title">{copy.searchResults}</h2>
          <ul>
            {locations.map((location) => (
              <li key={`${location.id}:${location.latitude}:${location.longitude}`}>
                <button type="button" onClick={() => void loadForecast(location)}>
                  <MapPin aria-hidden="true" />
                  <span>
                    <strong>{location.name}</strong>
                    {locationDescription(location) && <small>{locationDescription(location)}</small>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {searching && <p className="weather-status" role="status">{copy.searching}</p>}
      {error && <p className="weather-error" role="alert">{error}</p>}

      <section className="weather-source" aria-label={copy.source}>
        <div>
          <strong>{copy.source}: Open-Meteo</strong>
          <p>{copy.sourceNote}</p>
        </div>
        <a href="https://open-meteo.com/en/docs" target="_blank" rel="noopener noreferrer">
          {copy.sourceLink}<ExternalLink aria-hidden="true" />
        </a>
        <dl>
          <div>
            <dt>{copy.lastUpdated}</dt>
            <dd>
              {forecast
                ? new Date(forecast.fetchedAt).toLocaleString(
                  language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN",
                )
                : copy.notLoaded}
            </dd>
          </div>
          <div>
            <dt>{copy.termsLink}</dt>
            <dd>
              <a href="https://open-meteo.com/en/terms" target="_blank" rel="noopener noreferrer">
                Open-Meteo
              </a>
            </dd>
          </div>
        </dl>
      </section>

      {loadingForecast && (
        <div className="weather-loading" role="status" aria-label={copy.currentTitle}>
          <span /><span /><span />
        </div>
      )}

      {forecast && selectedLocation && (
        <>
          <section className="weather-location" aria-labelledby="weather-location-title">
            <CloudRain aria-hidden="true" />
            <div>
              <p>{locationDescription(selectedLocation) || copy.currentLocation}</p>
              <h2 id="weather-location-title">{selectedLocation.name}</h2>
              <strong className="weather-condition">
                {getWeatherCondition(forecast.current.weatherCode, language)}
              </strong>
            </div>
          </section>

          <section className="weather-current-grid" aria-labelledby="weather-current-title">
            <h2 className="weather-section-title" id="weather-current-title">{copy.currentTitle}</h2>
            <article>
              <CloudRain aria-hidden="true" />
              <h3>{copy.temperature}</h3>
              <strong>{formatNumber(forecast.current.temperatureC, copy.missingValue)} °C</strong>
            </article>
            <article>
              <Droplets aria-hidden="true" />
              <h3>{copy.humidity}</h3>
              <strong>{Math.round(forecast.current.relativeHumidityPercent)}%</strong>
            </article>
            <article>
              <Wind aria-hidden="true" />
              <h3>{copy.wind}</h3>
              <strong>{formatNumber(forecast.current.windSpeedKmh, copy.missingValue)} km/h</strong>
            </article>
            <article>
              <CloudRain aria-hidden="true" />
              <h3>{copy.rain}</h3>
              <strong>{formatNumber(forecast.current.rainMm, copy.missingValue)} mm</strong>
            </article>
            <article>
              <Droplets aria-hidden="true" />
              <h3>{copy.precipitation}</h3>
              <strong>{formatNumber(forecast.current.precipitationMm, copy.missingValue)} mm</strong>
            </article>
          </section>

          <section className="weather-forecast" aria-labelledby="weather-forecast-title">
            <h2 id="weather-forecast-title">{copy.forecastTitle}</h2>
            <div>
              {forecast.daily.map((day) => (
                <article key={day.date}>
                  <strong>{formatForecastDate(day.date, language)}</strong>
                  <p>{getWeatherCondition(day.weatherCode, language)}</p>
                  <strong>
                    {formatNumber(day.temperatureMaxC, copy.missingValue, 0)}° /
                    {" "}{formatNumber(day.temperatureMinC, copy.missingValue, 0)}°C
                  </strong>
                  <small>
                    {copy.precipitationChance}: {formatNumber(day.precipitationProbabilityMaxPercent, copy.missingValue, 0)}%
                  </small>
                  <small>
                    {copy.precipitation}: {formatNumber(day.precipitationSumMm, copy.missingValue)} mm
                  </small>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {!forecast && !loadingForecast && !error && (
        <p className="weather-status" role="status">{copy.noForecast}</p>
      )}
    </main>
  );
}
