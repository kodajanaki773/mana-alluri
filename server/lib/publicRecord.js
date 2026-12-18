export function sanitizePublicRecord(resource, record) {
  const result = { ...record, id: record.id ?? record._id?.toString(), _id: undefined };
  if (resource !== "centres" && resource !== "villages") return result;

  if (resource === "centres") delete result.active;
  const coordinates = result.coordinates;
  const validCoordinates =
    coordinates?.status === "Verified" &&
    coordinates.verifiedAt &&
    Number.isFinite(coordinates.latitude) &&
    Number.isFinite(coordinates.longitude) &&
    coordinates.latitude >= -90 &&
    coordinates.latitude <= 90 &&
    coordinates.longitude >= -180 &&
    coordinates.longitude <= 180;

  if (validCoordinates) {
    result.coordinates = {
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      status: "Verified",
      verifiedAt: coordinates.verifiedAt,
    };
  } else {
    delete result.coordinates;
  }
  return result;
}
