export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  isLastKnown?: boolean;
}

export class LocationService {
  private static lastKnownLocation: LocationCoordinates | null = null;

  /**
   * Acquire best available GPS location with fallback handling
   */
  public static async getCurrentLocation(): Promise<LocationCoordinates> {
    try {
      const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;
      if (nav && nav.geolocation) {
        const position = await new Promise<any>((resolve, reject) => {
          nav.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 5000,
            enableHighAccuracy: true,
          });
        });
        const coords: LocationCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          isLastKnown: false,
        };
        this.lastKnownLocation = coords;
        return coords;
      }
    } catch (err) {
      console.warn('⚠️ [LocationService] Standard GPS location fetch failed/timed out.', err);
    }

    if (this.lastKnownLocation) {
      return { ...this.lastKnownLocation, isLastKnown: true };
    }

    // Fallback position (Default India Regional Metropolitan Center for prototype)
    return {
      latitude: 28.6139,
      longitude: 77.2090,
      isLastKnown: true,
    };
  }

  public static setLastKnownLocation(coords: LocationCoordinates) {
    this.lastKnownLocation = coords;
  }
}

export default LocationService;
