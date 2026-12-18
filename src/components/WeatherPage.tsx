import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Crosshair,
  Droplets,
  ExternalLink,
  Gauge,
  MapPin,
  RefreshCw,
  Search,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
  X,
} from "lucide-react";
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
    .filter((value) => value !== location.name)
    .filter((value, index, values) => values.indexOf(value) === index)
    .join(" · ");
}

function formatForecastHour(time: string): string {
  return time.match(/T(\d{2}:\d{2})/)?.[1] ?? time;
}

function windDirection(degrees: number | null, language: WeatherLanguage, missing: string): string {
  if (degrees === null) return missing;
  const index = Math.round(degrees / 22.5) % 16;
  const directions = {
    en: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
    te: ["ఉత్తరం", "ఉత్తర-ఈశాన్యం", "ఈశాన్యం", "తూర్పు-ఈశాన్యం", "తూర్పు", "తూర్పు-ఆగ్నేయం", "ఆగ్నేయం", "దక్షిణ-ఆగ్నేయం", "దక్షిణం", "దక్షిణ-నైరుతి", "నైరుతి", "పడమర-నైరుతి", "పడమర", "పడమర-వాయువ్యం", "వాయువ్యం", "ఉత్తర-వాయువ్యం"],
    hi: ["उत्तर", "उत्तर-उत्तरपूर्व", "उत्तरपूर्व", "पूर्व-उत्तरपूर्व", "पूर्व", "पूर्व-दक्षिणपूर्व", "दक्षिणपूर्व", "दक्षिण-दक्षिणपूर्व", "दक्षिण", "दक्षिण-दक्षिणपश्चिम", "दक्षिणपश्चिम", "पश्चिम-दक्षिणपश्चिम", "पश्चिम", "पश्चिम-उत्तरपश्चिम", "उत्तरपश्चिम", "उत्तर-उत्तरपश्चिम"],
  };
  return `${directions[language][index]} (${Math.round(degrees)}°)`;
}

function WeatherIcon({ code }: { code: number }) {
  if (code === 0) return <Sun aria-hidden="true" />;
  if (code <= 2) return <CloudSun aria-hidden="true" />;
  if (code === 3) return <Cloud aria-hidden="true" />;
  if (code === 45 || code === 48) return <CloudFog aria-hidden="true" />;
  if (code >= 51 && code <= 67 || code >= 80 && code <= 82) return <CloudRain aria-hidden="true" />;
  if (code >= 71 && code <= 77 || code === 85 || code === 86) return <CloudSnow aria-hidden="true" />;
  if (code >= 95) return <CloudLightning aria-hidden="true" />;
  return <CloudSun aria-hidden="true" />;
}

export default function WeatherPage({ language }: { language: WeatherLanguage }) {
  const copy = weatherCopy[language];
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState<WeatherLocation[]>([]);
  const [recentLocations, setRecentLocations] = useState<WeatherLocation[]>(() => weatherService.readRecentLocations());
  const [selectedLocation, setSelectedLocation] = useState<WeatherLocation | null>(null);
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [forecastCached, setForecastCached] = useState(false);
  const [searching, setSearching] = useState(false);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const searchController = useRef<AbortController | null>(null);
  const forecastController = useRef<AbortController | null>(null);
  const searchTimer = useRef<number | null>(null);
  const activeSearchTerm = useRef("");
  const loadingForecastRef = useRef(false);
  const selectedLocationRef = useRef<WeatherLocation | null>(null);
  const loadForecastRef = useRef<(location: WeatherLocation, forceRefresh?: boolean) => Promise<boolean>>(async () => false);

  useEffect(() => () => {
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    searchController.current?.abort();
    forecastController.current?.abort();
  }, []);

  async function searchPlaces(searchValue: string, force = false) {
    const searchTerm = searchValue.trim();
    if (searchTerm.length < 2) {
      if (force) setError(copy.searchHint);
      return;
    }
    if (activeSearchTerm.current === searchTerm && searchController.current && !searchController.current.signal.aborted) {
      return;
    }

    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    activeSearchTerm.current = searchTerm;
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
      if (!controller.signal.aborted) {
        activeSearchTerm.current = "";
        setSearching(false);
      }
    }
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (searchTimer.current !== null) {
      window.clearTimeout(searchTimer.current);
      searchTimer.current = null;
    }
    void searchPlaces(query, true);
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    setError("");
    setLocations([]);
    setSearching(false);
    searchController.current?.abort();
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);

    const normalized = value.trim();
    if (normalized.length >= 2) {
      searchTimer.current = window.setTimeout(() => {
        searchTimer.current = null;
        void searchPlaces(value);
      }, 350);
    }
  }

  function clearSearch() {
    if (searchTimer.current !== null) {
      window.clearTimeout(searchTimer.current);
      searchTimer.current = null;
    }
    searchController.current?.abort();
    setQuery("");
    setLocations([]);
    setSearching(false);
    setError("");
  }

  async function loadForecast(location: WeatherLocation, forceRefresh = false): Promise<boolean> {
    const sameLocation = selectedLocation?.latitude === location.latitude
      && selectedLocation.longitude === location.longitude;
    const cached = weatherService.readCachedForecast(location.latitude, location.longitude)
      ?? (sameLocation ? forecast : null);
    forecastController.current?.abort();
    const controller = new AbortController();
    forecastController.current = controller;
    setSelectedLocation(location);
    if (!sameLocation || (!forecast && cached)) {
      setForecast(cached);
      setForecastCached(Boolean(cached));
    }
    if (!cached && !sameLocation) setForecast(null);
    loadingForecastRef.current = true;
    setLoadingForecast(true);
    setError("");
    try {
      const result = forceRefresh
        ? await weatherService.refreshForecast(location.latitude, location.longitude, controller.signal)
        : await weatherService.getForecast(location.latitude, location.longitude, controller.signal);
      if (controller.signal.aborted) return false;
      setForecast(result);
      setForecastCached(false);
      weatherService.storeCachedForecast(location.latitude, location.longitude, result);
      return true;
    } catch (cause) {
      if (controller.signal.aborted) return false;
      const fallback = weatherService.readCachedForecast(location.latitude, location.longitude)
        ?? (sameLocation ? forecast : null);
      if (fallback) {
        setForecast(fallback);
        setForecastCached(true);
        setError(copy.cachedForecast);
      } else {
        setForecast(null);
        setForecastCached(false);
        setError(copy.serviceError);
      }
      console.warn("Could not load weather forecast.", cause);
      return false;
    } finally {
      if (!controller.signal.aborted) {
        loadingForecastRef.current = false;
        setLoadingForecast(false);
      }
    }
  }

  function selectLocation(location: WeatherLocation) {
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    searchController.current?.abort();
    setSearching(false);
    setQuery(location.name);
    setLocations([]);
    setRecentLocations(weatherService.storeRecentLocation(location));
    void loadForecast(location);
  }

  function useCurrentLocation() {
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    searchController.current?.abort();
    setSearching(false);
    setLocations([]);
    setError("");
    if (!navigator.geolocation) {
      setError(copy.locationUnavailable);
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!Number.isFinite(coords.latitude) || !Number.isFinite(coords.longitude)) {
          setLocating(false);
          setError(copy.locationError);
          return;
        }
        void (async () => {
          let location: WeatherLocation;
          let nearbyNameUnavailable = false;
          try {
            location = await weatherService.reverseLocation(coords.latitude, coords.longitude, language);
            setRecentLocations(weatherService.storeRecentLocation(location));
          } catch (cause) {
            console.warn("Could not identify the nearby location.", cause);
            nearbyNameUnavailable = true;
            location = {
              id: `browser-location:${coords.latitude.toFixed(5)}:${coords.longitude.toFixed(5)}`,
              name: copy.currentLocation,
              country: "India",
              countryCode: "IN",
              latitude: coords.latitude,
              longitude: coords.longitude,
            };
          }
          setLocating(false);
          setQuery(location.name);
          const forecastLoaded = await loadForecast(location);
          if (nearbyNameUnavailable) {
            setError(forecastLoaded
              ? copy.nearbyLocationUnavailable
              : `${copy.nearbyLocationUnavailable} ${copy.serviceError}`);
          }
        })();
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

  selectedLocationRef.current = selectedLocation;
  loadForecastRef.current = loadForecast;

  useEffect(() => {
    const refreshTimer = window.setInterval(() => {
      const location = selectedLocationRef.current;
      if (!location || loadingForecastRef.current) return;
      void loadForecastRef.current(location, true);
    }, 15 * 60 * 1000);
    return () => window.clearInterval(refreshTimer);
  }, []);

  useEffect(() => {
    if (selectedLocationRef.current) return;
    const recent = weatherService.readRecentLocations()[0];
    const defaultLocation: WeatherLocation = recent ?? {
      id: "1260932",
      name: "Pāderu",
      featureCode: "PPL",
      admin1: "Andhra Pradesh",
      admin2: "Alluri Sitharama Raju",
      admin3: "Paderu",
      country: "India",
      countryCode: "IN",
      latitude: 18.07776,
      longitude: 82.66037,
      timezone: "Asia/Kolkata",
    };
    setQuery(defaultLocation.name);
    setRecentLocations(weatherService.storeRecentLocation(defaultLocation));
    void loadForecastRef.current(defaultLocation);
  }, []);

  return (
    <main className="weather-page" id="main-content">
      <header className="weather-heading">
        <p className="section-kicker">{copy.independentNotice}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <form className="weather-tools" onSubmit={handleSearchSubmit}>
        <label>
          {copy.queryLabel}
          <input
            type="search"
            value={query}
            minLength={2}
            maxLength={100}
            autoComplete="off"
            placeholder={copy.queryPlaceholder}
            onChange={(event) => handleQueryChange(event.target.value)}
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
        <button type="button" onClick={clearSearch} disabled={!query && !locations.length}>
          <X aria-hidden="true" />
          {copy.clearSearch}
        </button>
      </form>

      <p className="weather-privacy-note">{copy.privacyNote}</p>

      <section className="weather-recent" aria-labelledby="weather-recent-title">
        <h2 id="weather-recent-title">{copy.recentLocations}</h2>
        {recentLocations.length > 0 ? (
          <ul>
            {recentLocations.map((location) => (
              <li key={`${location.id}:${location.latitude}:${location.longitude}`}>
                <button type="button" onClick={() => selectLocation(location)}>
                  <MapPin aria-hidden="true" />
                  <span>{location.name}</span>
                  {locationDescription(location) && <small>{locationDescription(location)}</small>}
                </button>
              </li>
            ))}
          </ul>
        ) : <p>{copy.noRecentLocations}</p>}
      </section>

      {locations.length > 0 && (
        <section className="weather-search-results" aria-labelledby="weather-results-title">
          <h2 id="weather-results-title">{copy.searchResults}</h2>
          <ul>
            {locations.map((location) => (
              <li key={`${location.id}:${location.latitude}:${location.longitude}`}>
                <button type="button" onClick={() => selectLocation(location)}>
                  <MapPin aria-hidden="true" />
                  <span>
                    <strong>{location.name}</strong>
                    {locationDescription(location) && <small>{locationDescription(location)}</small>}
                    <small>
                      {location.featureCode ? `${location.featureCode} · ` : ""}
                      {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                      {location.countryCode ? ` · ${location.countryCode}` : ""}
                    </small>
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
          {selectedLocation?.id.startsWith("osm:") && (
            <p>
              {copy.reverseGeocodeAttribution}{" "}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
                OpenStreetMap
              </a>
            </p>
          )}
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
                ) + (forecastCached ? ` · ${copy.cachedData}` : "")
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
            <WeatherIcon code={forecast.current.weatherCode} />
            <div className="weather-location-details">
              <p>{locationDescription(selectedLocation) || copy.currentLocation}</p>
              <h2 id="weather-location-title">{selectedLocation.name}</h2>
              <strong className="weather-condition">
                {getWeatherCondition(forecast.current.weatherCode, language)}
              </strong>
              <small>
                {selectedLocation.latitude.toFixed(5)}, {selectedLocation.longitude.toFixed(5)}
                {selectedLocation.countryCode ? ` · ${selectedLocation.countryCode}` : ""}
              </small>
            </div>
            <button type="button" onClick={() => void loadForecast(selectedLocation, true)} disabled={loadingForecast}>
              <RefreshCw aria-hidden="true" />
              {loadingForecast ? copy.refreshing : copy.refresh}
            </button>
          </section>

          {forecastCached && <p className="weather-cache-note" role="status">{copy.cachedData}</p>}

          <section className="weather-current-grid" aria-labelledby="weather-current-title">
            <h2 className="weather-section-title" id="weather-current-title">{copy.currentTitle}</h2>
            <article>
              <Thermometer aria-hidden="true" />
              <h3>{copy.temperature}</h3>
              <strong>{formatNumber(forecast.current.temperatureC, copy.missingValue)} °C</strong>
            </article>
            <article>
              <Thermometer aria-hidden="true" />
              <h3>{copy.feelsLike}</h3>
              <strong>{formatNumber(forecast.current.feelsLikeC, copy.missingValue)} °C</strong>
            </article>
            <article>
              <WeatherIcon code={forecast.current.weatherCode} />
              <h3>{copy.conditions}</h3>
              <strong>{getWeatherCondition(forecast.current.weatherCode, language)}</strong>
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
              <Wind aria-hidden="true" />
              <h3>{copy.windDirection}</h3>
              <strong>{windDirection(forecast.current.windDirectionDegrees, language, copy.missingValue)}</strong>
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
            <article>
              <Cloud aria-hidden="true" />
              <h3>{copy.cloudCover}</h3>
              <strong>{formatNumber(forecast.current.cloudCoverPercent, copy.missingValue, 0)}%</strong>
            </article>
            <article>
              <Gauge aria-hidden="true" />
              <h3>{copy.pressure}</h3>
              <strong>{formatNumber(forecast.current.pressureHPa, copy.missingValue, 0)} hPa</strong>
            </article>
            <article>
              <Sunrise aria-hidden="true" />
              <h3>{copy.sunrise}</h3>
              <strong>{formatForecastHour(forecast.daily[0].sunrise)}</strong>
            </article>
            <article>
              <Sunset aria-hidden="true" />
              <h3>{copy.sunset}</h3>
              <strong>{formatForecastHour(forecast.daily[0].sunset)}</strong>
            </article>
          </section>

          <section className="weather-hourly" aria-labelledby="weather-hourly-title">
            <h2 id="weather-hourly-title">{copy.hourlyTitle}</h2>
            <div>
              {forecast.hourly.map((hour) => (
                <article key={hour.time}>
                  <time>{formatForecastHour(hour.time)}</time>
                  <strong>{formatNumber(hour.temperatureC, copy.missingValue, 0)} °C</strong>
                  <small>{copy.precipitationChance}: {formatNumber(hour.precipitationProbabilityPercent, copy.missingValue, 0)}%</small>
                  <small>{copy.precipitation}: {formatNumber(hour.precipitationMm, copy.missingValue)} mm</small>
                  <small>{copy.wind}: {formatNumber(hour.windSpeedKmh, copy.missingValue, 0)} km/h</small>
                </article>
              ))}
            </div>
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
                  <small>{copy.sunrise}: {formatForecastHour(day.sunrise)}</small>
                  <small>{copy.sunset}: {formatForecastHour(day.sunset)}</small>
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
