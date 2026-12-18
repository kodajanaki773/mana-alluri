const dataChangedEvent = "event: data-changed\ndata: {}\n\n";

export function createLiveUpdateHub() {
  const clients = new Set();

  return {
    subscribe(response) {
      clients.add(response);
      return () => clients.delete(response);
    },
    publish() {
      for (const response of clients) {
        if (!response.destroyed && !response.writableEnded) response.write(dataChangedEvent);
      }
    },
  };
}
